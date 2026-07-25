import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Text, Card, Switch, Divider } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-community-icons';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme/theme';

const SettingsScreen = ({ navigation }: any) => {
  const { user, logout } = useAuthStore();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [biometricsEnabled, setBiometricsEnabled] = React.useState(false);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Logout',
        onPress: async () => {
          try {
            await logout();
          } catch (error) {
            Alert.alert('Error', 'Failed to logout');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const SettingItem = ({ icon, label, value, onPress, showSwitch = false, switchValue = false, onSwitchChange }: any) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={showSwitch}
    >
      <View style={styles.settingLeft}>
        <MaterialCommunityIcons name={icon} size={24} color={colors.primary} style={styles.settingIcon} />
        <View>
          <Text style={styles.settingLabel}>{label}</Text>
          {value && <Text style={styles.settingValue}>{value}</Text>}
        </View>
      </View>
      {showSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          color={colors.primary}
        />
      ) : (
        <MaterialCommunityIcons name="chevron-right" size={24} color={colors.gray} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={styles.title}>Settings</Text>

        {/* User Profile Section */}
        <Card style={styles.profileCard}>
          <View style={styles.profileContent}>
            <View style={styles.avatarContainer}>
              <MaterialCommunityIcons name="account-circle" size={60} color={colors.primary} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.displayName}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              <View style={styles.roleBadge}>
                <MaterialCommunityIcons
                  name={user?.role === 'admin' ? 'shield-account' : 'account-tie'}
                  size={14}
                  color={colors.white}
                  style={styles.roleBadgeIcon}
                />
                <Text style={styles.roleBadgeText}>
                  {user?.role === 'admin' ? 'Administrator' : 'Staff Member'}
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Account Section */}
        <Text style={styles.sectionTitle}>Account</Text>
        <Card style={styles.section}>
          <SettingItem
            icon="building"
            label="Company"
            value={user?.companyName}
          />
          <Divider />
          <SettingItem
            icon="email"
            label="Email"
            value={user?.email}
          />
          <Divider />
          <SettingItem
            icon="lock"
            label="Change Password"
            onPress={() => Alert.alert('Change Password', 'Password change coming soon!')}
          />
        </Card>

        {/* Preferences Section */}
        <Text style={styles.sectionTitle}>Preferences</Text>
        <Card style={styles.section}>
          <SettingItem
            icon="bell"
            label="Low Stock Notifications"
            showSwitch
            switchValue={notificationsEnabled}
            onSwitchChange={setNotificationsEnabled}
          />
          <Divider />
          <SettingItem
            icon="fingerprint"
            label="Biometric Login"
            showSwitch
            switchValue={biometricsEnabled}
            onSwitchChange={setBiometricsEnabled}
          />
          <Divider />
          <SettingItem
            icon="theme-light-dark"
            label="Theme"
            value="Light"
          />
        </Card>

        {/* App Info Section */}
        <Text style={styles.sectionTitle}>App Information</Text>
        <Card style={styles.section}>
          <SettingItem
            icon="information"
            label="App Version"
            value="1.0.0"
          />
          <Divider />
          <SettingItem
            icon="file-document"
            label="Terms of Service"
            onPress={() => Alert.alert('Terms', 'Terms & Conditions coming soon!')}
          />
          <Divider />
          <SettingItem
            icon="shield-alert"
            label="Privacy Policy"
            onPress={() => Alert.alert('Privacy', 'Privacy Policy coming soon!')}
          />
        </Card>

        {/* Support Section */}
        <Text style={styles.sectionTitle}>Support</Text>
        <Card style={styles.section}>
          <SettingItem
            icon="help-circle"
            label="Help & Support"
            onPress={() => Alert.alert('Help', 'Support email: support@stockmanager.com')}
          />
          <Divider />
          <SettingItem
            icon="bug"
            label="Report a Bug"
            onPress={() => Alert.alert('Bug Report', 'Email: bugs@stockmanager.com')}
          />
        </Card>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <MaterialCommunityIcons name="logout" size={20} color={colors.white} />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Stock Manager © 2024</Text>
          <Text style={styles.footerSubtext}>Professional Inventory Management</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    paddingBottom: spacing.xl,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.lg,
  },
  profileCard: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
    ...shadows.medium,
  },
  profileContent: {
    flexDirection: 'row',
    padding: spacing.lg,
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: spacing.lg,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    ...typography.h4,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  profileEmail: {
    ...typography.body2,
    color: colors.lightText,
    marginBottom: spacing.sm,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  roleBadgeIcon: {
    marginRight: spacing.xs,
  },
  roleBadgeText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.md,
    marginTop: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    ...shadows.small,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: spacing.md,
  },
  settingLabel: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '600',
  },
  settingValue: {
    ...typography.caption,
    color: colors.lightText,
    marginTop: spacing.xs,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    marginVertical: spacing.lg,
    ...shadows.medium,
  },
  logoutButtonText: {
    ...typography.button,
    color: colors.white,
    marginLeft: spacing.md,
    fontSize: 16,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.lg,
  },
  footerText: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '600',
  },
  footerSubtext: {
    ...typography.caption,
    color: colors.lightText,
    marginTop: spacing.xs,
  },
});

export default SettingsScreen;
