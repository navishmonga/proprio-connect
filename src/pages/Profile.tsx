import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/apiClient";
import type { User } from "@/types";
import { User as UserIcon, ShieldAlert, KeyRound, Building, Phone, Mail } from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [emergencyContact, setEmergencyContact] = useState({
    name: "",
    phone: "",
    relationship: "",
  });

  // Password reset form
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const u = await apiClient.auth.me();
        setUser(u);
        setName(u.name || "");
        setPhone(u.phone || "");
        setBio(u.bio || "");
        setEmergencyContact({
          name: u.emergencyContact?.name || "",
          phone: u.emergencyContact?.phone || "",
          relationship: u.emergencyContact?.relationship || "",
        });
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await apiClient.tenants.updateProfile({
        name,
        phone,
        bio,
        emergencyContact,
      });
      setUser(updated);
      toast.success("Profile and emergency contact updated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile");
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    try {
      const res = await apiClient.auth.forgotPassword(user?.email || "");
      if (res.resetToken) {
        await apiClient.auth.resetPassword({
          token: res.resetToken,
          newPassword,
        });
        toast.success("Password updated successfully!");
        setNewPassword("");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update password");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Profile & Contact Settings</h1>
          <p className="text-muted-foreground text-sm">
            Manage your personal profile, role permissions, and designated emergency contact.
          </p>
        </div>

        {/* OVERVIEW BADGE CARD */}
        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-16 w-16 rounded-full object-cover border" />
              ) : (
                <div className="h-16 w-16 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-2xl">
                  {user?.name?.charAt(0) || "U"}
                </div>
              )}
              <div>
                <h2 className="text-xl font-bold">{user?.name}</h2>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                  <Mail className="h-3 w-3" /> {user?.email}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline" className="capitalize text-xs font-semibold">
                    Role: {user?.role?.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* PROFILE & EMERGENCY CONTACT FORM */}
        <form onSubmit={handleSaveProfile} className="space-y-6">
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <UserIcon className="h-4 w-4 text-primary" /> Personal Information
              </CardTitle>
              <CardDescription>Your contact information within the organization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="prof-name">Full Name</Label>
                  <Input
                    id="prof-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prof-phone">Phone Number</Label>
                  <Input
                    id="prof-phone"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="prof-bio">Bio / Notes</Label>
                <Textarea
                  id="prof-bio"
                  placeholder="Tell staff a bit about yourself or tenancy notes..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* EMERGENCY CONTACT SECTION */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-500" /> Emergency Contact
              </CardTitle>
              <CardDescription>
                Designated contact in the event of building emergencies or urgent inquiries.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="em-name">Contact Name</Label>
                  <Input
                    id="em-name"
                    placeholder="Full name"
                    value={emergencyContact.name}
                    onChange={(e) =>
                      setEmergencyContact({ ...emergencyContact, name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="em-rel">Relationship</Label>
                  <Input
                    id="em-rel"
                    placeholder="e.g. Spouse, Parent, Sibling"
                    value={emergencyContact.relationship}
                    onChange={(e) =>
                      setEmergencyContact({ ...emergencyContact, relationship: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="em-phone">Contact Phone</Label>
                  <Input
                    id="em-phone"
                    type="tel"
                    placeholder="+1 (555) 999-9999"
                    value={emergencyContact.phone}
                    onChange={(e) =>
                      setEmergencyContact({ ...emergencyContact, phone: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit">Save Profile Changes</Button>
              </div>
            </CardContent>
          </Card>
        </form>

        {/* SECURITY & PASSWORD CHANGE */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-primary" /> Security & Password
            </CardTitle>
            <CardDescription>Update your login credentials</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="new-pwd">New Password</Label>
                <Input
                  id="new-pwd"
                  type="password"
                  placeholder="Min 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <Button type="submit" variant="outline">Update Password</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
