import React from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

export default function CGVScreen() {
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
  })

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={2}>
            Conditions générales de vente
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lastUpdated}>Dernière mise à jour : 15 janvier 2026</Text>

        {/* Article 1 */}
        <Text style={styles.sectionTitle}>Article 1 — Objet</Text>
        <Text style={styles.paragraph}>
          Les présentes conditions générales de vente (CGV) régissent l'ensemble des transactions
          effectuées sur la plateforme Mon Beau Savon, accessible via l'application mobile du même
          nom. Mon Beau Savon est une marketplace dédiée à la vente de savons artisanaux et de
          cosmétiques naturels fabriqués par des artisans savonniers indépendants.
        </Text>
        <Text style={styles.paragraph}>
          Toute commande passée sur la plateforme implique l'acceptation pleine et entière des
          présentes CGV. Mon Beau Savon se réserve le droit de modifier ces conditions à tout moment ;
          les modifications prennent effet dès leur publication dans l'application.
        </Text>

        {/* Article 2 */}
        <Text style={styles.sectionTitle}>Article 2 — Produits</Text>
        <Text style={styles.paragraph}>
          Les produits proposés sur Mon Beau Savon sont des savons artisanaux, huiles, baumes et
          cosmétiques naturels créés à la main par nos artisans partenaires. Chaque fiche produit
          présente une description détaillée incluant la composition, les ingrédients, le poids net,
          les conseils d'utilisation et les précautions d'emploi.
        </Text>
        <Text style={styles.paragraph}>
          Les photographies des produits sont fournies à titre illustratif. En raison du caractère
          artisanal des fabrications, de légères variations de teinte, de forme ou de texture sont
          possibles d'un produit à l'autre sans que cela ne constitue un défaut. La disponibilité
          des produits est indiquée en temps réel sur les fiches produit ; Mon Beau Savon ne saurait
          être tenu responsable d'une rupture de stock survenant après la validation d'une commande.
        </Text>

        {/* Article 3 */}
        <Text style={styles.sectionTitle}>Article 3 — Prix</Text>
        <Text style={styles.paragraph}>
          Tous les prix affichés sur Mon Beau Savon sont indiqués en euros, toutes taxes comprises
          (TTC), conformément à la réglementation française en vigueur. La TVA applicable est celle
          en vigueur au jour de la commande.
        </Text>
        <Text style={styles.paragraph}>
          Des frais de livraison s'ajoutent au prix des produits et sont indiqués clairement avant
          la validation définitive de la commande. Ces frais varient selon le mode de livraison
          choisi et le poids total du colis. La livraison est offerte pour toute commande d'un
          montant supérieur ou égal à 45 €. Mon Beau Savon se réserve le droit de modifier ses
          tarifs à tout moment, sans que cela n'affecte les commandes déjà confirmées.
        </Text>

        {/* Article 4 */}
        <Text style={styles.sectionTitle}>Article 4 — Commandes</Text>
        <Text style={styles.paragraph}>
          Pour passer une commande, l'acheteur doit disposer d'un compte Mon Beau Savon valide et
          être âgé d'au moins 18 ans. Le processus de commande comprend : la sélection des produits,
          l'ajout au panier, la saisie de l'adresse de livraison, le choix du mode de paiement,
          puis la validation finale.
        </Text>
        <Text style={styles.paragraph}>
          La commande est considérée comme définitive à réception du paiement. Un e-mail de
          confirmation récapitulant les produits commandés, le montant total et l'adresse de
          livraison est envoyé automatiquement à l'adresse associée au compte de l'acheteur. Mon
          Beau Savon se réserve le droit de refuser toute commande présentant un caractère
          anormal ou litigieux.
        </Text>

        {/* Article 5 */}
        <Text style={styles.sectionTitle}>Article 5 — Livraison</Text>
        <Text style={styles.paragraph}>
          Les livraisons sont assurées en France métropolitaine uniquement. Les délais de livraison
          sont indicatifs et s'établissent généralement entre 3 et 5 jours ouvrés à compter de la
          confirmation de commande. Ces délais peuvent être allongés lors de périodes de forte
          activité (fêtes, soldes) ou en cas de force majeure.
        </Text>
        <Text style={styles.paragraph}>
          Mon Beau Savon s'engage à préparer et expédier les commandes dans un délai maximal de
          2 jours ouvrés suivant la réception du paiement. Un numéro de suivi de colis est transmis
          par e-mail dès l'expédition. En cas de colis endommagé ou perdu, l'acheteur doit
          contacter le service client à support@monbeausavon.fr dans un délai de 7 jours suivant
          la livraison prévue.
        </Text>

        {/* Article 6 */}
        <Text style={styles.sectionTitle}>Article 6 — Droit de rétractation</Text>
        <Text style={styles.paragraph}>
          Conformément aux articles L.221-18 et suivants du Code de la consommation, l'acheteur
          dispose d'un délai de 14 jours calendaires à compter de la réception des produits pour
          exercer son droit de rétractation, sans avoir à justifier de motifs ni à payer de pénalités.
        </Text>
        <Text style={styles.paragraph}>
          Pour exercer ce droit, l'acheteur doit notifier sa décision à Mon Beau Savon via
          l'application ou par e-mail à support@monbeausavon.fr, en indiquant le numéro de commande
          concerné. Les produits doivent être retournés dans leur état d'origine, non utilisés et
          dans leur emballage d'origine. Les frais de retour sont à la charge de l'acheteur. Le
          remboursement est effectué dans un délai de 14 jours suivant la réception du retour.
        </Text>
        <Text style={styles.paragraph}>
          Le droit de rétractation ne s'applique pas aux produits descellés après livraison et qui,
          pour des raisons d'hygiène ou de protection de la santé, ne peuvent être retournés.
        </Text>

        {/* Article 7 */}
        <Text style={styles.sectionTitle}>Article 7 — Garanties</Text>
        <Text style={styles.paragraph}>
          Tous les produits vendus sur Mon Beau Savon bénéficient de la garantie légale de conformité
          prévue aux articles L.217-4 à L.217-14 du Code de la consommation, ainsi que de la garantie
          légale contre les vices cachés prévue aux articles 1641 à 1648 du Code civil.
        </Text>
        <Text style={styles.paragraph}>
          En cas de produit non conforme (erreur de produit, produit défectueux ou endommagé), l'acheteur
          dispose d'un délai de 2 ans à compter de la livraison pour agir. Mon Beau Savon s'engage à
          proposer le remplacement du produit défectueux ou, à défaut, un remboursement intégral.
          Les artisans partenaires certifient que leurs produits respectent la réglementation européenne
          relative aux produits cosmétiques (règlement CE 1223/2009).
        </Text>

        {/* Article 8 */}
        <Text style={styles.sectionTitle}>Article 8 — Responsabilité</Text>
        <Text style={styles.paragraph}>
          Mon Beau Savon agit en qualité d'intermédiaire entre les acheteurs et les artisans
          savonniers. La responsabilité de Mon Beau Savon ne saurait être engagée en cas de dommage
          résultant d'une utilisation inappropriée des produits, d'une réaction allergique à un
          ingrédient dûment mentionné sur la fiche produit, ou de tout événement relevant de la
          force majeure.
        </Text>
        <Text style={styles.paragraph}>
          Il incombe à l'acheteur de vérifier la liste complète des ingrédients avant tout achat,
          notamment en cas d'allergie ou de sensibilité cutanée connue. Mon Beau Savon met à
          disposition un champ dédié pour renseigner les allergies dans le profil utilisateur,
          afin de faciliter les recommandations de produits adaptés.
        </Text>
        <Text style={styles.paragraph}>
          Pour toute question relative aux présentes CGV, vous pouvez contacter notre service
          client à l'adresse support@monbeausavon.fr ou via le formulaire de contact disponible
          dans l'application.
        </Text>
      </ScrollView>
    </View>
  )
}
