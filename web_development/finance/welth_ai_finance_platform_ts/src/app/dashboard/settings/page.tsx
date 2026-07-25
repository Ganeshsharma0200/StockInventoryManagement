import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-600 mt-2">Manage your account preferences</p>
      </div>

      {/* Profile Settings */}
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Profile</h2>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              className="mt-1 w-full p-2 border rounded-md"
              value="user@example.com"
              disabled
            />
          </div>
          <div>
            <label className="text-sm font-medium">Display Name</label>
            <input
              type="text"
              className="mt-1 w-full p-2 border rounded-md"
              placeholder="Your name"
            />
          </div>
        </div>
      </Card>

      {/* Notification Settings */}
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Notifications</h2>
        <div className="space-y-3">
          <div className="flex items-center">
            <input type="checkbox" id="budget-alerts" defaultChecked className="mr-3" />
            <label htmlFor="budget-alerts" className="text-sm">
              Send budget limit warnings
            </label>
          </div>
          <div className="flex items-center">
            <input type="checkbox" id="monthly-reports" defaultChecked className="mr-3" />
            <label htmlFor="monthly-reports" className="text-sm">
              Send monthly financial reports
            </label>
          </div>
          <div className="flex items-center">
            <input type="checkbox" id="insights" defaultChecked className="mr-3" />
            <label htmlFor="insights" className="text-sm">
              Receive AI-generated insights
            </label>
          </div>
        </div>
      </Card>

      {/* API Settings */}
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Danger Zone</h2>
        <p className="text-sm text-gray-600 mb-4">Irreversible actions</p>
        <Button variant="destructive">Delete Account</Button>
      </Card>
    </div>
  );
}
