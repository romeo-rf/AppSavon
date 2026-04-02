import React from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

export default function AProposScreen() {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const router = useRouter()

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: insets.top,
      backgroundColor: colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: Spacing.md,
      paddingBottom: Spacing.sm2,
      minHeight: 52,
    },
    backButton: {
      position: 'absolute',
      left: Spacing.md,
      bottom: Spacing.sm2,
      padding: Spacing.xs,
    },
    headerTitle: {
      ...Typography.appHeader,
      color: colors.text,
      textAlign: 'center',
    },
    scrollContent: {
      paddingBottom: Spacing.xxl,
    },

    // --- Hero / Logo area ---
    heroSection: {
      alignItems: 'center',
      paddingTop: Spacing.xl2,
      paddingBottom: Spacing.xl,
      paddingHorizontal: Spacing.md,
      backgroundColor: colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    logoCircle: {
      width: 88,
      height: 88,
      borderRadius: 44,
      backgroundColor: colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.md,
    },
    appName: {
      fontFamily: Fonts.headingExtraBold,
      fontSize: 26,
      letterSpacing: -0.6,
      color: colors.text,
      marginBottom: Spacing.xs,
    },
    versionBadge: {
      fontFamily: Fonts.labelSemiBold,
      fontSize: 12,
      letterSpacing: 1.5,
      textTransform: 'uppercase',
      color: colors.textTertiary,
    },

    // --- Stats row ---
    statsRow: {
      flexDirection: 'row',
      marginHorizontal: Spacing.md,
      marginTop: Spacing.lg,
      marginBottom: Spacing.xs,
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: Spacing.md,
    },
    statDivider: {
      width: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      alignSelf: 'stretch',
    },
    statValue: {
      fontFamily: Fonts.heading,
      fontSize: 18,
      color: colors.primary,
      marginBottom: 2,
    },
    statLabel: {
      fontFamily: Fonts.bodyRegular,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 0.2,
    },

    // --- Content sections ---
    section: {
      marginTop: Spacing.lg,
      paddingHorizontal: Spacing.md,
    },
    sectionTitle: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      color: colors.text,
      marginBottom: Spacing.sm,
    },
    bodyText: {
      fontFamily: Fonts.bodyRegular,
      fontSize: 14,
      lineHeight: 22,
      color: colors.textSecondary,
    },

    // --- Mission card ---
    missionCard: {
      marginHorizontal: Spacing.md,
      marginTop: Spacing.lg,
      backgroundColor: colors.primaryLight,
      borderRadius: 14,
      padding: Spacing.md,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Spacing.sm2,
    },
    missionIconWrap: {
      marginTop: 2,
    },
    missionText: {
      fontFamily: Fonts.bodySemiBold,
      fontSize: 15,
      lineHeight: 23,
      color: colors.primary,
      flex: 1,
    },

    // --- Values row ---
    valuesRow: {
      flexDirection: 'row',
      gap: Spacing.sm,
      marginTop: Spacing.sm,
    },
    valueChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      paddingHorizontal: Spacing.sm2,
      paddingVertical: Spacing.xs + 2,
      gap: Spacing.xs,
    },
    valueChipText: {
      fontFamily: Fonts.bodyMedium,
      fontSize: 12,
      color: colors.textSecondary,
    },

    // --- Contact / social links ---
    contactRow: {
      flexDirection: 'row',
      gap: Spacing.sm,
      marginTop: Spacing.sm,
    },
    contactButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Spacing.sm,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      paddingVertical: Spacing.sm2,
      paddingHorizontal: Spacing.md,
    },
    contactButtonText: {
      fontFamily: Fonts.bodySemiBold,
      fontSize: 13,
      color: colors.text,
    },

    // --- Footer ---
    footer: {
      alignItems: 'center',
      marginTop: Spacing.xl2,
      marginBottom: Spacing.lg,
      paddingHorizontal: Spacing.md,
    },
    footerText: {
      fontFamily: Fonts.bodyRegular,
      fontSize: 13,
      color: colors.textTertiary,
      textAlign: 'center',
    },
    footerVersion: {
      fontFamily: Fonts.bodyRegular,
      fontSize: 11,
      color: colors.textTertiary,
      marginTop: Spacing.xs,
    },
  })

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>À propos</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo / hero area */}
        <View style={styles.heroSection}>
          <View style={styles.logoCircle}>
            <Ionicons name="leaf" size={44} color={colors.primary} />
          </View>
          <Text style={styles.appName}>Mon Beau Savon</Text>
          <Text style={styles.versionBadge}>Version 1.0.0</Text>
        </View>

        {/* Mission card */}
        <View style={styles.missionCard}>
          <View style={styles.missionIconWrap}>
            <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
          </View>
          <Text style={styles.missionText}>
            Connecter artisans savonniers et amateurs de cosmétiques naturels, pour un soin du
            corps authentique et responsable.
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>150+</Text>
            <Text style={styles.statLabel}>Savons</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>30+</Text>
            <Text style={styles.statLabel}>Artisans</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>★ 4.8</Text>
            <Text style={styles.statLabel}>Note moyenne</Text>
          </View>
        </View>

        {/* Notre histoire */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notre histoire</Text>
          <Text style={styles.bodyText}>
            Mon Beau Savon est née d'une conviction simple : les meilleurs soins sont ceux que l'on
            peut comprendre. Fabriqués à la main, avec des ingrédients que l'on prononce et que l'on
            reconnaît, nos savons racontent chacun une histoire — celle de l'artisan qui les a
            imaginés, du territoire dont ils s'inspirent, et des mains qu'ils vont chérir.
          </Text>
          <Text style={[styles.bodyText, { marginTop: Spacing.sm }]}>
            Lancée en 2025, notre plateforme réunit des artisans savonniers indépendants de toute
            la France et leur offre une vitrine digitale pour toucher une communauté passionnée de
            cosmétiques naturels et de savoir-faire authentique.
          </Text>
        </View>

        {/* Nos valeurs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nos valeurs</Text>
          <View style={styles.valuesRow}>
            <View style={styles.valueChip}>
              <Ionicons name="leaf-outline" size={14} color={colors.primary} />
              <Text style={styles.valueChipText}>Naturel</Text>
            </View>
            <View style={styles.valueChip}>
              <Ionicons name="construct-outline" size={14} color={colors.primary} />
              <Text style={styles.valueChipText}>Artisanal</Text>
            </View>
            <View style={styles.valueChip}>
              <Ionicons name="earth-outline" size={14} color={colors.primary} />
              <Text style={styles.valueChipText}>Éco-responsable</Text>
            </View>
          </View>
          <Text style={[styles.bodyText, { marginTop: Spacing.sm2 }]}>
            Chaque produit référencé sur Mon Beau Savon est fabriqué sans sulfate, paraben ni
            conservateur synthétique. Nous travaillons exclusivement avec des artisans qui partagent
            notre engagement pour des formulations transparentes et des emballages sobres.
          </Text>
        </View>

        {/* Notre équipe */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notre équipe</Text>
          <Text style={styles.bodyText}>
            Derrière Mon Beau Savon, une petite équipe passionnée alliant expertise en développement
            mobile, en cosmétique naturelle et en commerce artisanal. Nous sommes convaincus que la
            technologie doit se mettre au service des savoir-faire humains, et non l'inverse.
          </Text>
          <Text style={[styles.bodyText, { marginTop: Spacing.sm }]}>
            Nous collaborons étroitement avec nos artisans partenaires pour garantir la qualité de
            chaque fiche produit, l'exactitude des compositions et la fiabilité des informations sur
            les allergènes. Chaque nouveau savon référencé passe par un processus de validation
            rigoureux avant d'apparaître dans l'application.
          </Text>
        </View>

        {/* Contact & réseaux */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nous retrouver</Text>
          <View style={styles.contactRow}>
            <TouchableOpacity style={styles.contactButton} activeOpacity={0.7}>
              <Ionicons name="logo-instagram" size={18} color={colors.primary} />
              <Text style={styles.contactButtonText}>Instagram</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.contactButton} activeOpacity={0.7}>
              <Ionicons name="mail-outline" size={18} color={colors.primary} />
              <Text style={styles.contactButtonText}>Contact</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Fait avec ❤️ en France</Text>
          <Text style={styles.footerVersion}>
            Mon Beau Savon v1.0.0 — © {new Date().getFullYear()} Tous droits réservés
          </Text>
        </View>
      </ScrollView>
    </View>
  )
}
