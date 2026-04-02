import React from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

export default function ConfidentialiteScreen() {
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
      maxWidth: '72%',
    },
    scrollContent: {
      padding: Spacing.md,
      paddingBottom: Spacing.xxl,
    },
    lastUpdated: {
      fontFamily: Fonts.bodyRegular,
      fontSize: 12,
      color: colors.textTertiary,
      marginBottom: Spacing.lg,
    },
    sectionTitle: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      color: colors.text,
      marginTop: Spacing.lg,
      marginBottom: Spacing.sm,
    },
    paragraph: {
      fontFamily: Fonts.bodyRegular,
      fontSize: 14,
      lineHeight: 22,
      color: colors.textSecondary,
      marginBottom: Spacing.sm,
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: Spacing.xs,
      paddingLeft: Spacing.sm,
    },
    bulletDot: {
      fontFamily: Fonts.bodyRegular,
      fontSize: 14,
      lineHeight: 22,
      color: colors.primary,
      marginRight: Spacing.sm,
    },
    bulletText: {
      fontFamily: Fonts.bodyRegular,
      fontSize: 14,
      lineHeight: 22,
      color: colors.textSecondary,
      flex: 1,
    },
    infoBox: {
      backgroundColor: colors.primaryLight,
      borderRadius: 10,
      padding: Spacing.md,
      marginTop: Spacing.sm,
      marginBottom: Spacing.sm,
    },
    infoBoxText: {
      fontFamily: Fonts.bodyRegular,
      fontSize: 13,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    infoBoxEmail: {
      fontFamily: Fonts.bodySemiBold,
      fontSize: 13,
      color: colors.primary,
    },
  })

  const BulletItem = ({ text }: { text: string }) => (
    <View style={styles.bulletRow}>
      <Text style={styles.bulletDot}>•</Text>
      <Text style={styles.bulletText}>{text}</Text>
    </View>
  )

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={2}>
            Politique de confidentialité
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lastUpdated}>Dernière mise à jour : 15 janvier 2026</Text>

        <Text style={styles.paragraph}>
          La présente politique de confidentialité décrit la manière dont Mon Beau Savon collecte,
          utilise et protège les données à caractère personnel de ses utilisateurs, conformément au
          Règlement Général sur la Protection des Données (RGPD — UE 2016/679) et à la loi
          Informatique et Libertés.
        </Text>

        {/* Section 1 */}
        <Text style={styles.sectionTitle}>1. Responsable du traitement</Text>
        <Text style={styles.paragraph}>
          Le responsable du traitement des données personnelles collectées via l'application Mon
          Beau Savon est la société Mon Beau Savon SAS, dont le siège social est situé en France.
          Pour toute question relative à la protection de vos données, vous pouvez nous contacter à
          l'adresse suivante :
        </Text>
        <View style={styles.infoBox}>
          <Text style={styles.infoBoxText}>
            Mon Beau Savon SAS{'\n'}
            Service Protection des Données{'\n'}
            <Text style={styles.infoBoxEmail}>privacy@monbeausavon.fr</Text>
          </Text>
        </View>

        {/* Section 2 */}
        <Text style={styles.sectionTitle}>2. Données collectées</Text>
        <Text style={styles.paragraph}>
          Dans le cadre de l'utilisation de l'application et de la gestion de vos commandes, nous
          collectons les données suivantes :
        </Text>
        <BulletItem text="Données d'identification : nom, prénom, adresse e-mail" />
        <BulletItem text="Données de livraison : adresse postale complète, numéro de téléphone" />
        <BulletItem text="Données de santé (facultatives) : allergies et sensibilités déclarées, utilisées uniquement pour personnaliser les recommandations produits" />
        <BulletItem text="Données de navigation : interactions avec l'application, produits consultés et favoris" />
        <BulletItem text="Données de paiement : gérées exclusivement par notre prestataire de paiement certifié PCI-DSS ; Mon Beau Savon ne stocke jamais vos coordonnées bancaires" />
        <Text style={[styles.paragraph, { marginTop: Spacing.sm }]}>
          La collecte de données est strictement limitée à ce qui est nécessaire aux finalités
          décrites ci-dessous (principe de minimisation des données).
        </Text>

        {/* Section 3 */}
        <Text style={styles.sectionTitle}>3. Finalités du traitement</Text>
        <Text style={styles.paragraph}>
          Vos données personnelles sont traitées pour les finalités suivantes :
        </Text>
        <BulletItem text="Gestion des commandes : création et suivi des commandes, facturation, livraison" />
        <BulletItem text="Gestion du compte utilisateur : création, authentification et sécurisation de votre espace personnel" />
        <BulletItem text="Personnalisation : recommandations de produits adaptés à vos préférences et allergies déclarées" />
        <BulletItem text="Notifications : envoi d'alertes relatives à vos commandes, promotions (avec votre consentement préalable) et nouveautés" />
        <BulletItem text="Amélioration du service : analyse anonymisée des usages pour améliorer l'application" />
        <BulletItem text="Obligations légales : conservation des données comptables et fiscales conformément à la réglementation en vigueur" />

        {/* Section 4 */}
        <Text style={styles.sectionTitle}>4. Durée de conservation</Text>
        <Text style={styles.paragraph}>
          Vos données personnelles sont conservées pendant une durée de 3 ans à compter de votre
          dernière commande ou de votre dernière connexion à l'application, puis supprimées ou
          anonymisées.
        </Text>
        <Text style={styles.paragraph}>
          Par exception, les données nécessaires au respect d'obligations légales (données de
          facturation, justificatifs comptables) sont conservées pendant 10 ans conformément au
          Code de commerce. Les données de santé (allergies) sont supprimées dès la clôture de
          votre compte, sauf si vous en demandez explicitement la conservation.
        </Text>

        {/* Section 5 */}
        <Text style={styles.sectionTitle}>5. Vos droits</Text>
        <Text style={styles.paragraph}>
          Conformément au RGPD, vous disposez des droits suivants sur vos données personnelles :
        </Text>
        <BulletItem text="Droit d'accès : obtenir une copie de l'ensemble des données que nous détenons à votre sujet" />
        <BulletItem text="Droit de rectification : corriger des données inexactes ou incomplètes" />
        <BulletItem text="Droit à l'effacement : demander la suppression de vos données (« droit à l'oubli »)" />
        <BulletItem text="Droit à la portabilité : recevoir vos données dans un format structuré et lisible par machine" />
        <BulletItem text="Droit d'opposition : vous opposer au traitement de vos données à des fins de prospection commerciale" />
        <BulletItem text="Droit de retrait du consentement : retirer à tout moment votre consentement pour les traitements basés sur celui-ci" />
        <Text style={[styles.paragraph, { marginTop: Spacing.sm }]}>
          Pour exercer ces droits, contactez-nous à :
        </Text>
        <View style={styles.infoBox}>
          <Text style={styles.infoBoxText}>
            <Text style={styles.infoBoxEmail}>support@monbeausavon.fr</Text>
            {'\n'}Objet du message : « Exercice de droits RGPD »{'\n'}
            Réponse sous 30 jours ouvrés
          </Text>
        </View>
        <Text style={styles.paragraph}>
          Vous avez également le droit d'introduire une réclamation auprès de la CNIL
          (Commission Nationale de l'Informatique et des Libertés) si vous estimez que le
          traitement de vos données ne respecte pas la réglementation applicable.
        </Text>

        {/* Section 6 */}
        <Text style={styles.sectionTitle}>6. Sécurité des données</Text>
        <Text style={styles.paragraph}>
          Mon Beau Savon met en œuvre des mesures techniques et organisationnelles appropriées
          pour protéger vos données personnelles contre tout accès non autorisé, perte, destruction
          ou divulgation accidentelle.
        </Text>
        <BulletItem text="Chiffrement TLS/SSL de toutes les communications entre l'application et nos serveurs" />
        <BulletItem text="Chiffrement des données sensibles au repos (mots de passe hashés, données de santé)" />
        <BulletItem text="Accès restreint aux données : seuls les collaborateurs habilités peuvent accéder à vos informations, dans la limite de leurs attributions" />
        <BulletItem text="Audits de sécurité réguliers et tests d'intrusion menés par des prestataires spécialisés" />
        <BulletItem text="Procédure de notification des violations de données conformément aux obligations RGPD (72 heures)" />

        {/* Section 7 */}
        <Text style={styles.sectionTitle}>7. Cookies et traceurs</Text>
        <Text style={styles.paragraph}>
          L'application Mon Beau Savon n'utilise aucun cookie tiers à des fins publicitaires ou
          de pistage inter-applications. Nous n'intégrons aucun SDK publicitaire, réseau social ou
          outil d'analyse tiers susceptible de partager vos données avec des partenaires extérieurs.
        </Text>
        <Text style={styles.paragraph}>
          Les seuls mécanismes de stockage local utilisés sont des tokens d'authentification
          (stockés de manière sécurisée via le trousseau du système) et des préférences
          applicatives (thème, langue), strictement nécessaires au fonctionnement de l'application.
          Aucun de ces éléments n'est partagé avec des tiers.
        </Text>
        <Text style={styles.paragraph}>
          Pour toute question concernant cette politique, n'hésitez pas à nous contacter à
          support@monbeausavon.fr. Nous nous engageons à répondre dans les meilleurs délais.
        </Text>
      </ScrollView>
    </View>
  )
}
