export const Fonts = {
  heading: 'PlusJakartaSans_700Bold',
  headingExtraBold: 'PlusJakartaSans_800ExtraBold',
  headingSemiBold: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'Manrope_700Bold',
  bodySemiBold: 'Manrope_600SemiBold',
  bodyMedium: 'Manrope_500Medium',
  bodyRegular: 'Manrope_400Regular',
  labelSemiBold: 'Inter_600SemiBold',
  labelMedium: 'Inter_500Medium',
} as const

export const Typography = {
  // Titres wizard (36px)
  wizardTitle: {
    fontFamily: Fonts.heading,
    fontSize: 36,
    letterSpacing: -0.9,
    lineHeight: 45,
  },
  // Header app (20px)
  appHeader: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    letterSpacing: -0.5,
    lineHeight: 28,
  },
  // Logo (30px)
  logo: {
    fontFamily: Fonts.headingExtraBold,
    fontSize: 30,
    letterSpacing: -0.75,
  },
  // Section title (20px)
  sectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    lineHeight: 28,
  },
  // Card title (18px)
  cardTitle: {
    fontFamily: Fonts.headingSemiBold,
    fontSize: 18,
    lineHeight: 28,
  },
  // Card title small (14px)
  cardTitleSm: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    lineHeight: 20,
  },
  // CTA button (18px)
  ctaButton: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    lineHeight: 28,
  },
  // Body (14px)
  body: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 21,
  },
  // Body small (12px)
  bodySm: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 18,
  },
  // Label caps (12px)
  labelCaps: {
    fontFamily: Fonts.labelSemiBold,
    fontSize: 12,
    letterSpacing: 2.4,
    textTransform: 'uppercase' as const,
  },
  // Label counter (12px)
  labelCounter: {
    fontFamily: Fonts.labelMedium,
    fontSize: 12,
  },
  // Pill text (12px)
  pill: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    lineHeight: 16,
  },
  // Meta (10px)
  meta: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    lineHeight: 15,
  },
  // Meta caps (10px)
  metaCaps: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 10,
    letterSpacing: 3.6,
    textTransform: 'uppercase' as const,
  },
  // Stats (11px)
  stats: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 11,
    lineHeight: 16.5,
  },
  // Tab label (10px)
  tabLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    letterSpacing: 0.25,
    textTransform: 'uppercase' as const,
  },
}
