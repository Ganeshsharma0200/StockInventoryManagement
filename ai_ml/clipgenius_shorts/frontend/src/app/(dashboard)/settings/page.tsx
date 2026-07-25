import SettingsForm from './_components/SettingsForm';

export const metadata = {
  title: 'Settings — ClipGenius',
  description: 'Manage your account settings, plan, and preferences.',
};

export default function SettingsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account, plan, and video generation preferences.
        </p>
      </div>

      <SettingsForm />
    </div>
  );
}
