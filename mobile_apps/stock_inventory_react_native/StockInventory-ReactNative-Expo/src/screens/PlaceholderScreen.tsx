import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-community-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme/theme';

// Placeholder screens to be imported in MainNavigator

const PlaceholderScreen = ({ title, icon }: any) => (
  <View style={styles.container}>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons name={icon} size={80} color={colors.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Card style={styles.card}>
        <Text style={styles.message}>This screen is ready for implementation</Text>
      </Card>
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  iconContainer: {
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.lg,
    fontWeight: '700',
  },
  card: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    ...shadows.medium,
  },
  message: {
    ...typography.body2,
    color: colors.lightText,
    textAlign: 'center',
  },
});

export default PlaceholderScreen;
