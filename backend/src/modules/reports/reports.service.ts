import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Property, PropertyDocument } from '../properties/schemas/property.schema.js';
import { Unit, UnitDocument } from '../properties/schemas/unit.schema.js';
import { Lease, LeaseDocument } from '../tenants/schemas/lease.schema.js';
import {
  RentSchedule,
  RentScheduleDocument,
} from '../payments/schemas/rent-schedule.schema.js';
import { Payment, PaymentDocument } from '../payments/schemas/payment.schema.js';
import {
  Maintenance,
  MaintenanceDocument,
} from '../maintenance/schemas/maintenance.schema.js';
import {
  LEASE_STATUS,
  MAINTENANCE_STATUS,
  PROPERTY_STATUS,
  RENT_SCHEDULE_STATUS,
  UNIT_STATUS,
} from '../../common/constants/index.js';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Property.name)
    private readonly propertyModel: Model<PropertyDocument>,
    @InjectModel(Unit.name)
    private readonly unitModel: Model<UnitDocument>,
    @InjectModel(Lease.name)
    private readonly leaseModel: Model<LeaseDocument>,
    @InjectModel(RentSchedule.name)
    private readonly rentScheduleModel: Model<RentScheduleDocument>,
    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,
    @InjectModel(Maintenance.name)
    private readonly maintenanceModel: Model<MaintenanceDocument>,
  ) {}

  async getOwnerDashboard(organizationId: string) {
    const orgObjId = new Types.ObjectId(organizationId);

    // 1. Properties
    const totalProperties = await this.propertyModel.countDocuments({
      organizationId: orgObjId,
      status: PROPERTY_STATUS.ACTIVE,
    });

    const properties = await this.propertyModel.find({
      organizationId: orgObjId,
      status: PROPERTY_STATUS.ACTIVE,
    });
    const propertyIds = properties.map((p) => p._id);

    // 2. Units & Occupancy
    const [totalUnits, occupiedUnits, vacantUnits, maintenanceUnits] =
      await Promise.all([
        this.unitModel.countDocuments({ propertyId: { $in: propertyIds } }),
        this.unitModel.countDocuments({
          propertyId: { $in: propertyIds },
          status: UNIT_STATUS.OCCUPIED,
        }),
        this.unitModel.countDocuments({
          propertyId: { $in: propertyIds },
          status: UNIT_STATUS.VACANT,
        }),
        this.unitModel.countDocuments({
          propertyId: { $in: propertyIds },
          status: UNIT_STATUS.MAINTENANCE,
        }),
      ]);

    const occupancyRate =
      totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

    // 3. Monthly Rent roll (occupied units rent)
    const occupiedUnitList = await this.unitModel.find({
      propertyId: { $in: propertyIds },
      status: UNIT_STATUS.OCCUPIED,
    });
    const monthlyRent = occupiedUnitList.reduce(
      (sum, u) => sum + (u.rentAmount || 0),
      0,
    );

    // 4. Outstanding Payments
    const outstandingSchedules = await this.rentScheduleModel.find({
      organizationId: orgObjId,
      status: {
        $in: [RENT_SCHEDULE_STATUS.PENDING, RENT_SCHEDULE_STATUS.OVERDUE],
      },
    });
    const outstandingPayments = outstandingSchedules.reduce(
      (sum, s) => sum + (s.amount || 0),
      0,
    );

    // 5. Recent Payments
    const recentPayments = await this.paymentModel
      .find({ organizationId: orgObjId })
      .populate('tenantId', 'name email')
      .populate('propertyId', 'name')
      .sort({ paidDate: -1 })
      .limit(5)
      .exec();

    return {
      totalProperties,
      totalUnits,
      occupiedUnits,
      vacantUnits,
      maintenanceUnits,
      occupancyRate,
      monthlyRent,
      outstandingPayments,
      unpaidCount: outstandingSchedules.length,
      recentPayments,
    };
  }

  async getManagerDashboard(organizationId: string) {
    const orgObjId = new Types.ObjectId(organizationId);
    const now = new Date();
    const sixtyDaysLater = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

    // 1. Open Maintenance Requests
    const openMaintenance = await this.maintenanceModel
      .find({
        organizationId: orgObjId,
        status: {
          $in: [
            MAINTENANCE_STATUS.OPEN,
            MAINTENANCE_STATUS.ASSIGNED,
            MAINTENANCE_STATUS.IN_PROGRESS,
          ],
        },
      })
      .populate('propertyId', 'name')
      .populate('unitId', 'unitNumber')
      .populate('tenantId', 'name phone')
      .populate('assignedManagerId', 'name')
      .sort({ createdAt: -1 })
      .limit(10)
      .exec();

    const openMaintenanceCount = await this.maintenanceModel.countDocuments({
      organizationId: orgObjId,
      status: {
        $in: [
          MAINTENANCE_STATUS.OPEN,
          MAINTENANCE_STATUS.ASSIGNED,
          MAINTENANCE_STATUS.IN_PROGRESS,
        ],
      },
    });

    // 2. Upcoming Leases (expiring in next 60 days)
    const upcomingLeases = await this.leaseModel
      .find({
        organizationId: orgObjId,
        status: LEASE_STATUS.ACTIVE,
        endDate: { $gte: now, $lte: sixtyDaysLater },
      })
      .populate('propertyId', 'name')
      .populate('unitId', 'unitNumber')
      .populate('tenantId', 'name email phone')
      .sort({ endDate: 1 })
      .limit(10)
      .exec();

    // 3. Overdue Payments
    const overduePayments = await this.rentScheduleModel
      .find({
        organizationId: orgObjId,
        status: {
          $in: [RENT_SCHEDULE_STATUS.PENDING, RENT_SCHEDULE_STATUS.OVERDUE],
        },
        dueDate: { $lt: now },
      })
      .populate('propertyId', 'name')
      .populate('unitId', 'unitNumber')
      .populate('tenantId', 'name email phone')
      .sort({ dueDate: 1 })
      .limit(10)
      .exec();

    const totalOverdueAmount = overduePayments.reduce(
      (sum, p) => sum + (p.amount || 0),
      0,
    );

    return {
      openMaintenanceRequests: openMaintenanceCount,
      maintenanceItems: openMaintenance,
      upcomingLeases,
      overduePayments,
      totalOverdueAmount,
    };
  }

  async getRentCollectionReport(organizationId: string) {
    const orgObjId = new Types.ObjectId(organizationId);

    // Group rent schedules by period
    const schedules = await this.rentScheduleModel
      .find({ organizationId: orgObjId })
      .sort({ period: 1 })
      .exec();

    const periodsMap: Record<
      string,
      { period: string; billed: number; collected: number; overdue: number }
    > = {};

    for (const s of schedules) {
      if (!periodsMap[s.period]) {
        periodsMap[s.period] = {
          period: s.period,
          billed: 0,
          collected: 0,
          overdue: 0,
        };
      }
      periodsMap[s.period].billed += s.amount || 0;
      if (s.status === RENT_SCHEDULE_STATUS.PAID) {
        periodsMap[s.period].collected += s.amount || 0;
      } else {
        periodsMap[s.period].overdue += s.amount || 0;
      }
    }

    const data = Object.values(periodsMap).map((item) => ({
      ...item,
      collectionRate:
        item.billed > 0 ? Math.round((item.collected / item.billed) * 100) : 0,
    }));

    return { data };
  }

  async getOccupancyReport(organizationId: string) {
    const orgObjId = new Types.ObjectId(organizationId);

    const properties = await this.propertyModel
      .find({ organizationId: orgObjId, status: PROPERTY_STATUS.ACTIVE })
      .exec();

    const report = await Promise.all(
      properties.map(async (p) => {
        const [total, occupied, vacant, maintenance] = await Promise.all([
          this.unitModel.countDocuments({ propertyId: p._id }),
          this.unitModel.countDocuments({
            propertyId: p._id,
            status: UNIT_STATUS.OCCUPIED,
          }),
          this.unitModel.countDocuments({
            propertyId: p._id,
            status: UNIT_STATUS.VACANT,
          }),
          this.unitModel.countDocuments({
            propertyId: p._id,
            status: UNIT_STATUS.MAINTENANCE,
          }),
        ]);

        return {
          propertyId: p.id,
          propertyName: p.name,
          city: p.city,
          state: p.state,
          totalUnits: total,
          occupiedUnits: occupied,
          vacantUnits: vacant,
          maintenanceUnits: maintenance,
          occupancyRate: total > 0 ? Math.round((occupied / total) * 100) : 0,
        };
      }),
    );

    return { data: report };
  }

  async getMaintenanceSummaryReport(organizationId: string) {
    const orgObjId = new Types.ObjectId(organizationId);

    const requests = await this.maintenanceModel
      .find({ organizationId: orgObjId })
      .exec();

    const total = requests.length;
    const open = requests.filter(
      (r) =>
        r.status === MAINTENANCE_STATUS.OPEN ||
        r.status === MAINTENANCE_STATUS.ASSIGNED,
    ).length;
    const inProgress = requests.filter(
      (r) => r.status === MAINTENANCE_STATUS.IN_PROGRESS,
    ).length;
    const completed = requests.filter(
      (r) => r.status === MAINTENANCE_STATUS.COMPLETED,
    ).length;

    // Categories breakdown
    const categoryMap: Record<string, number> = {};
    for (const r of requests) {
      categoryMap[r.category] = (categoryMap[r.category] || 0) + 1;
    }

    return {
      totalRequests: total,
      openCount: open,
      inProgressCount: inProgress,
      completedCount: completed,
      categories: Object.entries(categoryMap).map(([category, count]) => ({
        category,
        count,
      })),
    };
  }
}
