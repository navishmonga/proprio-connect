import { useState, useEffect } from "react";
import { Building, Check, ChevronsUpDown, Plus, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiClient } from "@/lib/apiClient";
import type { Organization, User } from "@/types";
import { toast } from "sonner";

interface OrganizationSwitcherProps {
  currentOrgId?: string | null;
  onOrgChange?: (org: Organization) => void;
  currentUser?: User | null;
}

export function OrganizationSwitcher({
  currentOrgId,
  onOrgChange,
  currentUser,
}: OrganizationSwitcherProps) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [activeOrg, setActiveOrg] = useState<Organization | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  // Form states
  const [newOrgName, setNewOrgName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"owner" | "manager" | "tenant">("manager");
  const [loading, setLoading] = useState(false);

  const fetchOrgs = async () => {
    try {
      const data = await apiClient.organizations.list();
      setOrganizations(data);
      if (data.length > 0) {
        const found = currentOrgId
          ? data.find((o: Organization) => o.id === currentOrgId)
          : data[0];
        const selected = found || data[0];
        setActiveOrg(selected);
        if (selected && onOrgChange) {
          onOrgChange(selected);
        }
      }
    } catch {
      // not logged in or empty
    }
  };

  useEffect(() => {
    fetchOrgs();
  }, [currentOrgId]);

  const handleSwitch = async (org: Organization) => {
    try {
      await apiClient.organizations.switch(org.id);
      setActiveOrg(org);
      if (onOrgChange) onOrgChange(org);
      toast.success(`Switched to ${org.name}`);
      window.location.reload();
    } catch (err: any) {
      toast.error(err.message || "Failed to switch organization");
    }
  };

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;
    setLoading(true);
    try {
      const created = await apiClient.organizations.create({ name: newOrgName });
      toast.success(`Created organization: ${created.name}`);
      setIsCreateOpen(false);
      setNewOrgName("");
      await fetchOrgs();
    } catch (err: any) {
      toast.error(err.message || "Failed to create organization");
    } finally {
      setLoading(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrg || !inviteEmail.trim()) return;
    setLoading(true);
    try {
      await apiClient.organizations.addMember(activeOrg.id, {
        email: inviteEmail,
        role: inviteRole,
      });
      toast.success(`Added ${inviteEmail} as ${inviteRole}`);
      setIsInviteOpen(false);
      setInviteEmail("");
      await fetchOrgs();
    } catch (err: any) {
      toast.error(err.message || "Failed to add member");
    } finally {
      setLoading(false);
    }
  };

  const isOwnerOrManager =
    currentUser?.role === "owner" ||
    currentUser?.role === "manager" ||
    currentUser?.role === "landlord";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2 border-border/80 bg-background/50 backdrop-blur"
          >
            <Building className="h-4 w-4 text-primary" />
            <span className="max-w-[140px] truncate font-medium">
              {activeOrg?.name || "Select Org"}
            </span>
            <ChevronsUpDown className="h-3 w-3 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            Organizations ({organizations.length})
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {organizations.map((org) => {
            const isSelected = activeOrg?.id === org.id;
            return (
              <DropdownMenuItem
                key={org.id}
                onClick={() => handleSwitch(org)}
                className="flex items-center justify-between"
              >
                <span className="truncate">{org.name}</span>
                {isSelected && <Check className="h-4 w-4 text-primary" />}
              </DropdownMenuItem>
            );
          })}
          {isOwnerOrManager && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setIsCreateOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Organization
              </DropdownMenuItem>
              {activeOrg && (
                <DropdownMenuItem onClick={() => setIsInviteOpen(true)}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Member to {activeOrg.name}
                </DropdownMenuItem>
              )}
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* CREATE ORG DIALOG */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Organization</DialogTitle>
            <DialogDescription>
              Organizations group properties, staff members, and tenants with isolated permissions.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateOrg} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="orgName">Organization Name</Label>
              <Input
                id="orgName"
                placeholder="e.g. Skyline Holdings"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Organization"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* INVITE MEMBER DIALOG */}
      <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Member to {activeOrg?.name}</DialogTitle>
            <DialogDescription>
              Assign a Property Manager or Tenant to this organization by email.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleInviteMember} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="memberEmail">User Email</Label>
              <Input
                id="memberEmail"
                type="email"
                placeholder="e.g. manager@proprio.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="memberRole">Role</Label>
              <Select
                value={inviteRole}
                onValueChange={(val: any) => setInviteRole(val)}
              >
                <SelectTrigger id="memberRole">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manager">Property Manager</SelectItem>
                  <SelectItem value="tenant">Tenant</SelectItem>
                  <SelectItem value="owner">Co-Owner</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsInviteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Adding..." : "Add Member"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
