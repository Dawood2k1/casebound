/**
 * Module: src/components/Screen.js
 *
 * Provides the safe-area, scroll and width constraints shared by application screens.
 * The shell owns page spacing so individual screens can focus on their content hierarchy.
 */
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '../theme';

export function Screen({
  title,
  eyebrow,
  children,
  footer,
  scroll = true,
  topInset = false,
  contentStyle,
}) {
  const { width } = useWindowDimensions();
  const horizontalPadding = width >= 768 ? spacing.xl : spacing.lg;
  const content = (
    <View
      style={[
        styles.content,
        { paddingHorizontal: horizontalPadding },
        contentStyle,
      ]}
    >
      {(eyebrow || title) && (
        <View style={styles.heading}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          {title ? (
            <Text
              accessibilityRole="header"
              style={[styles.title, width < 360 && styles.titleCompact]}
            >
              {title}
            </Text>
          ) : null}
        </View>
      )}
      {children}
    </View>
  );

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={topInset ? ['top', 'bottom'] : ['bottom']}
    >
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
      {footer ? (
        <View style={styles.footer}>
          <View
            style={[
              styles.footerContent,
              { paddingHorizontal: horizontalPadding },
            ]}
          >
            {footer}
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  heading: {
    marginBottom: spacing.lg,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '900',
    letterSpacing: -0.8,
  },
  titleCompact: {
    fontSize: 30,
    lineHeight: 36,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  footerContent: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
});
