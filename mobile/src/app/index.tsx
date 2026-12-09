import { today } from "@habits/shared";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ErrorMessage } from "@/components/Message";
import { HeatmapLegend, SummaryHeatmap, weeksThatFit } from "@/components/SummaryHeatmap";
import { useSummary } from "@/lib/api";
import { colors, fonts } from "@/theme";

const PADDING = 20;
const MAX_WIDTH = 640;

export default function HomeScreen() {
  const summary = useSummary();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, MAX_WIDTH) - PADDING * 2;
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    setRefreshing(true);
    await summary.refetch();
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.accent}
          />
        }
      >
        <View style={styles.header}>
          <Text role="heading" style={styles.logo}>
            habits
          </Text>
          <Link href="/new" asChild>
            <Pressable
              role="button"
              aria-label="New habit"
              style={({ pressed }) => [styles.newButton, pressed && styles.pressed]}
            >
              <Text style={styles.newButtonText}>+ New habit</Text>
            </Pressable>
          </Link>
        </View>

        <Text role="heading" style={styles.title}>
          Your progress
        </Text>

        {summary.isPending && (
          <ActivityIndicator color={colors.accent} aria-label="Loading progress" />
        )}

        {summary.isError && (
          <View style={styles.errorBox}>
            <ErrorMessage>Could not load your progress.</ErrorMessage>
            <Pressable
              role="button"
              aria-label="Try again"
              onPress={refresh}
              style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
            >
              <Text style={styles.newButtonText}>Try again</Text>
            </Pressable>
          </View>
        )}

        {summary.isSuccess && (
          <View style={styles.heatmap}>
            <SummaryHeatmap
              summary={summary.data}
              today={today()}
              weeks={weeksThatFit(contentWidth)}
              onSelectDay={(date) =>
                router.push({ pathname: "/day/[date]", params: { date } })
              }
            />
            <HeatmapLegend />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    padding: PADDING,
    gap: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    color: colors.text,
    fontFamily: fonts.extrabold,
    fontSize: 28,
  },
  newButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.accent,
    justifyContent: "center",
  },
  newButtonText: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
  pressed: { opacity: 0.7 },
  title: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 22,
  },
  heatmap: { gap: 16 },
  errorBox: { gap: 12, alignItems: "flex-start" },
  retryButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.surface,
    justifyContent: "center",
  },
});
