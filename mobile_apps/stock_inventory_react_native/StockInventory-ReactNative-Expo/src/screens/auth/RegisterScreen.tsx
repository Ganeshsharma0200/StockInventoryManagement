import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { Text, TextInput, Button, HelperText, SegmentedButtons } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-community-icons';
import LinearGradient from 'expo-linear-gradient';
import { useAuthStore, UserRole } from '../../store/authStore';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme/theme';

const RegisterScreen = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState<UserRole>('staff');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { register, error: authError, clearError } = useAuthStore();

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!displayName.trim()) {
      newErrors.displayName = 'Full name is required';
    }

    if (!companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      await register(email, password, displayName, companyName, role);
    } catch (err) {
      // Error is handled by the store
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.secondary, '#009955']} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <MaterialCommunityIcons name="account-plus" size={50} color={colors.white} />
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join Stock Manager</Text>
          </View>

          {/* Registration Form */}
          <View style={styles.formContainer}>
            {/* Display Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                mode="outlined"
                placeholder="John Doe"
                value={displayName}
                onChangeText={setDisplayName}
                editable={!loading}
                style={styles.input}
                left={<TextInput.Icon icon="account" color={colors.secondary} />}
                outlineColor={errors.displayName ? colors.error : colors.border}
                activeOutlineColor={errors.displayName ? colors.error : colors.secondary}
              />
              {errors.displayName && <HelperText type="error">{errors.displayName}</HelperText>}
            </View>

            {/* Company Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Company Name</Text>
              <TextInput
                mode="outlined"
                placeholder="Your Company"
                value={companyName}
                onChangeText={setCompanyName}
                editable={!loading}
                style={styles.input}
                left={<TextInput.Icon icon="building" color={colors.secondary} />}
                outlineColor={errors.companyName ? colors.error : colors.border}
                activeOutlineColor={errors.companyName ? colors.error : colors.secondary}
              />
              {errors.companyName && <HelperText type="error">{errors.companyName}</HelperText>}
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                mode="outlined"
                placeholder="your@email.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
                style={styles.input}
                left={<TextInput.Icon icon="email" color={colors.secondary} />}
                outlineColor={errors.email ? colors.error : colors.border}
                activeOutlineColor={errors.email ? colors.error : colors.secondary}
              />
              {errors.email && <HelperText type="error">{errors.email}</HelperText>}
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                mode="outlined"
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!loading}
                style={styles.input}
                left={<TextInput.Icon icon="lock" color={colors.secondary} />}
                right={
                  <TextInput.Icon
                    icon={showPassword ? 'eye-off' : 'eye'}
                    color={colors.secondary}
                    onPress={() => setShowPassword(!showPassword)}
                  />
                }
                outlineColor={errors.password ? colors.error : colors.border}
                activeOutlineColor={errors.password ? colors.error : colors.secondary}
              />
              {errors.password && <HelperText type="error">{errors.password}</HelperText>}
            </View>

            {/* Confirm Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                mode="outlined"
                placeholder="••••••••"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                editable={!loading}
                style={styles.input}
                left={<TextInput.Icon icon="lock-check" color={colors.secondary} />}
                right={
                  <TextInput.Icon
                    icon={showConfirmPassword ? 'eye-off' : 'eye'}
                    color={colors.secondary}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  />
                }
                outlineColor={errors.confirmPassword ? colors.error : colors.border}
                activeOutlineColor={errors.confirmPassword ? colors.error : colors.secondary}
              />
              {errors.confirmPassword && <HelperText type="error">{errors.confirmPassword}</HelperText>}
            </View>

            {/* Role Selection */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Role</Text>
              <SegmentedButtons
                value={role}
                onValueChange={(value) => setRole(value as UserRole)}
                buttons={[
                  {
                    value: 'admin',
                    label: 'Admin',
                    icon: 'shield-account',
                  },
                  {
                    value: 'staff',
                    label: 'Staff',
                    icon: 'account-tie',
                  },
                ]}
                style={styles.segmentedButtons}
              />
            </View>

            {/* Auth Error */}
            {authError && (
              <View style={styles.errorBox}>
                <MaterialCommunityIcons name="alert-circle" size={20} color={colors.error} />
                <Text style={styles.errorText}>{authError}</Text>
              </View>
            )}

            {/* Register Button */}
            <Button
              mode="contained"
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
              style={styles.registerButton}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
            >
              Create Account
            </Button>
          </View>

          {/* Login Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.white,
    marginTop: spacing.md,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.body2,
    color: colors.white,
    marginTop: spacing.sm,
    opacity: 0.9,
  },
  formContainer: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.large,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.body2,
    color: colors.text,
    marginBottom: spacing.sm,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.white,
  },
  segmentedButtons: {
    marginTop: spacing.sm,
  },
  errorBox: {
    flexDirection: 'row',
    backgroundColor: '#FFEBEE',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    alignItems: 'center',
  },
  errorText: {
    ...typography.body2,
    color: colors.error,
    marginLeft: spacing.md,
    flex: 1,
  },
  registerButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.md,
  },
  buttonContent: {
    paddingVertical: spacing.md,
  },
  buttonLabel: {
    ...typography.button,
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  footerText: {
    ...typography.body2,
    color: colors.white,
  },
  loginLink: {
    ...typography.body2,
    color: colors.white,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});

export default RegisterScreen;
