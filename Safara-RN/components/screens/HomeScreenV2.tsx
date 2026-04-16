// src/components/screens/HomeScreenV2.tsx
// Improved responsive mobile-friendly layout with sidebar, notifications, profile, and floating chatbot

import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Ionicons,
  Feather,
  MaterialCommunityIcons,
  FontAwesome,
} from "@expo/vector-icons";

import Badge from "../ui/Badge";
import ActivatedTourMode, { TouristId } from "./ActivatedTourMode";
import SOSEmergency from "./SOSEmergency";
import { getMyTrips } from "../../lib/tourist.service";
import Chatbot from "./Chatbot";
import CommunityHub from "./CommunityHub";
import ProfileHub from "./ProfileHub";

const { width } = Dimensions.get("window");
const isMobile = width < 768;

interface HomeScreenProps {
  userPhone?: string;
  userEmail?: string;
  isGuest?: boolean;
  personalId?: string | null;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onNavigate: (section: string) => void;
  onLogout?: () => void;
  onTouristStatusChange?: (hasActiveTour: boolean) => void;
  onViewModeChange?: (mode: "home" | "tour" | "chat" | "community" | "profile") => void;
}

type TripItem = {
  tid: string;
  status: "active" | "scheduled" | "expired";
  startDate: string;
  endDate: string;
  destination: string | null;
  travelerType: "indian" | "international";
  createdAt: string;
};

export default function HomeScreenV2({
  userPhone,
  userEmail,
  isGuest = false,
  personalId,
  theme,
  onToggleTheme,
  onNavigate,
  onLogout,
  onTouristStatusChange,
  onViewModeChange,
}: HomeScreenProps) {
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [showTrips, setShowTrips] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const [viewMode, setViewMode] = useState<"home" | "tour" | "chat" | "community" | "profile">("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [initialViewSet, setInitialViewSet] = useState(false);
  const [showSOS, setShowSOS] = useState(false);

  const isDark = theme === "dark";

  // Fetch trips
  useEffect(() => {
    if (isGuest || !userEmail) return;
    (async () => {
      try {
        const data = await getMyTrips(userEmail);
        const list = (data?.trips || []) as TripItem[];
        setTrips(list);

        const seenKey = `trips_seen_count:${userEmail}`;
        const seenRaw = await AsyncStorage.getItem(seenKey);
        const seen = seenRaw ? parseInt(seenRaw, 10) : 0;
        const total = list.length;
        const diff = total - seen;
        setNewCount(diff > 0 ? diff : 0);
      } catch {
        setTrips([]);
        setNewCount(0);
      }
    })();
  }, [isGuest, userEmail, personalId]);

  const active = trips.filter((t) => t.status === "active");
  const upcoming = trips.filter((t) => t.status === "scheduled");
  const expired = trips.filter((t) => t.status === "expired");
  const bellCount = active.length + upcoming.length;
  const activeTrip = active[0] || null;
  const hasActiveTour = !!activeTrip;

  const touristIdForTourMode: TouristId | null = activeTrip
    ? {
        id: activeTrip.tid,
        destination: activeTrip.destination || "Unknown",
        validUntil: new Date(activeTrip.endDate),
        status: "active",
      }
    : null;

  // Initial view mode
  useEffect(() => {
    if (!initialViewSet) {
      if (activeTrip) setViewMode("tour");
      else setViewMode("home");
      setInitialViewSet(true);
    }
  }, [activeTrip, initialViewSet]);

  // Notify parent
  useEffect(() => {
    if (onTouristStatusChange) onTouristStatusChange(hasActiveTour);
  }, [hasActiveTour, onTouristStatusChange]);

  useEffect(() => {
    if (onViewModeChange) onViewModeChange(viewMode);
  }, [viewMode, onViewModeChange]);

  // Color scheme
  const bgHeader = isDark ? "#1a1a2e" : "#ffffff";
  const bgContent = isDark ? "#0f0f23" : "#f8f9fa";
  const bgCard = isDark ? "#16213e" : "#ffffff";
  const borderColor = isDark ? "#2a3f5f" : "#e5e7eb";
  const textMain = isDark ? "#f1f5f9" : "#1a202c";
  const textSub = isDark ? "#a0aec0" : "#6b7280";
  const accentColor = "#2563eb";
  const successColor = "#10b981";
  const warningColor = "#f59e0b";
  const dangerColor = "#ef4444";

  function daysBetween(a: string, b: string): number {
    const d1 = new Date(a);
    const d2 = new Date(b);
    const ms = d2.getTime() - d1.getTime();
    return Math.ceil(ms / 86_400_000);
  }

  const todayISO = new Date().toISOString().slice(0, 10);

  async function handleOpenTrips() {
    setShowTrips(true);
    if (userEmail) {
      await AsyncStorage.setItem(`trips_seen_count:${userEmail}`, String(trips.length));
      setNewCount(0);
    }
  }

  function handleSectionClick(id: string, status: string) {
    if (status === "disabled") return;
    onNavigate(id);
    setSidebarOpen(false);
  }

  const hasPid = !!personalId;
  const sections = [
    {
      id: "personal-id",
      title: hasPid ? "View Personal ID" : "Create Personal ID",
      description: hasPid ? "Show and share your secure digital personal ID" : "Verify your identity for secure travel",
      icon: "shield",
      status: isGuest ? "disabled" : "available",
      color: "#3b82f6",
      badge: hasPid ? null : isGuest ? null : "Required",
    },
    {
      id: "plan-journey",
      title: "Plan Journey",
      description: "Discover safe travel routes and destinations",
      icon: "map-pin",
      status: "available",
      color: "#10b981",
      badge: null,
    },
    {
      id: "documents",
      title: "Documents",
      description: "Store, manage and access your travel files",
      icon: "file-text",
      status: isGuest ? "limited" : "available",
      color: "#0ea5e9",
      badge: null,
    },
    {
      id: "personal-safety",
      title: "Personal Safety",
      description: "Emergency contacts and safety preferences",
      icon: "heart",
      status: isGuest ? "limited" : "available",
      color: "#ef4444",
      badge: null,
    },
    {
      id: "feedback",
      title: "Feedback",
      description: "Share your travel experiences",
      icon: "message-square",
      status: "available",
      color: "#facc15",
      badge: null,
    },
    {
      id: "leaderboard",
      title: "Leaderboard",
      description: "View safety achievements and rewards",
      icon: "award",
      status: isGuest ? "view-only" : "available",
      color: "#f59e0b",
      badge: null,
    },
  ];

  // ─── Sidebar Component ───────────────────────────────────────────────────
  function SidebarComponent() {
    return (
      <View style={[styles.sidebar, { backgroundColor: bgCard }]}>
        <View style={[styles.sidebarHeader, { backgroundColor: accentColor }]}>
          <TouchableOpacity onPress={() => setSidebarOpen(false)}>
            <Feather name="x" size={28} color="#ffffff" />
          </TouchableOpacity>
          <Text style={styles.sidebarTitle}>Menu</Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView contentContainerStyle={styles.sidebarContent}>
          {/* Profile Quick View */}
          <TouchableOpacity
            style={[styles.sidebarProfileSection, { borderBottomColor: borderColor }]}
            onPress={() => {
              setShowProfile(true);
              setSidebarOpen(false);
            }}
          >
            <View style={[styles.profileAvatar, { backgroundColor: accentColor }]}>
              <Feather name="user" size={24} color="#ffffff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.profileName, { color: textMain }]}>{userPhone || "Guest User"}</Text>
              <Text style={[styles.profileEmail, { color: textSub }]}>{userEmail || "Not signed in"}</Text>
            </View>
            <Feather name="chevron-right" size={20} color={accentColor} />
          </TouchableOpacity>

          {/* Menu Items */}
          {sections.map((section) => (
            <TouchableOpacity
              key={section.id}
              style={[styles.sidebarMenuItem, { borderBottomColor: borderColor }]}
              onPress={() => handleSectionClick(section.id, section.status)}
              disabled={section.status === "disabled"}
              opacity={section.status === "disabled" ? 0.5 : 1}
            >
              <View style={[styles.sidebarMenuIcon, { backgroundColor: section.color + "20" }]}>
                <Feather name={section.icon as any} size={20} color={section.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sidebarMenuTitle, { color: textMain }]}>{section.title}</Text>
                <Text style={[styles.sidebarMenuDesc, { color: textSub }]} numberOfLines={1}>
                  {section.description}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Sidebar Footer */}
        <View style={[styles.sidebarFooter, { borderTopColor: borderColor }]}>
          <TouchableOpacity style={styles.sidebarFooterBtn} onPress={onToggleTheme}>
            <Feather name={isDark ? "sun" : "moon"} size={18} color={accentColor} />
            <Text style={[styles.sidebarFooterBtnText, { color: textMain }]}>
              {isDark ? "Light Mode" : "Dark Mode"}
            </Text>
          </TouchableOpacity>
          {!isGuest && (
            <TouchableOpacity style={styles.sidebarFooterBtn} onPress={onLogout}>
              <Feather name="log-out" size={18} color={dangerColor} />
              <Text style={[styles.sidebarFooterBtnText, { color: dangerColor }]}>Logout</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  // ─── Top Navigation Bar ──────────────────────────────────────────────────
  function TopNavBar() {
    return (
      <View style={[styles.topNav, { backgroundColor: bgHeader, borderBottomColor: borderColor }]}>
        <TouchableOpacity onPress={() => setSidebarOpen(true)} style={styles.navBtn}>
          <Feather name="menu" size={24} color={accentColor} />
        </TouchableOpacity>

        <View>
          <Text style={[styles.navTitle, { color: textMain }]}>SaFara</Text>
          <Text style={[styles.navSubtitle, { color: textSub }]}>Travel Safe</Text>
        </View>

        <View style={styles.navRightGroup}>
          {!isGuest && (
            <TouchableOpacity onPress={handleOpenTrips} style={styles.navBtn}>
              <MaterialCommunityIcons name="bell-outline" size={22} color={accentColor} />
              {bellCount > 0 && (
                <View style={[styles.navBadge, { backgroundColor: dangerColor }]}>
                  <Text style={styles.navBadgeText}>{Math.min(bellCount, 9)}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity onPress={() => setShowProfile(true)} style={styles.navBtn}>
            <View style={[styles.navAvatar, { backgroundColor: accentColor }]}>
              <Text style={styles.navAvatarText}>
                {isGuest ? "G" : userPhone?.charAt(0).toUpperCase() || "?"}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ─── Main Content ────────────────────────────────────────────────────────
  function HomeContent() {
    return (
      <ScrollView style={[styles.content, { backgroundColor: bgContent }]} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Welcome Banner */}
        <View style={[styles.welcomeBanner, { backgroundColor: accentColor }]}>
          <View>
            <Text style={styles.welcomeTitle}>Welcome to SaFara</Text>
            <Text style={styles.welcomeSubtitle}>{isGuest ? "Explore as a guest" : `Safe travels, ${userPhone}`}</Text>
          </View>
          {hasActiveTour && (
            <View style={[styles.activeTourBadge, { backgroundColor: successColor }]}>
              <Feather name="check-circle" size={20} color="#ffffff" />
            </View>
          )}
        </View>

        {/* Guest Banner */}
        {isGuest && (
          <View style={[styles.infoBanner, { backgroundColor: accentColor + "15", borderColor: accentColor }]}>
            <Ionicons name="information-circle-outline" size={20} color={accentColor} />
            <Text style={[styles.infoBannerText, { color: accentColor }]}>Sign in to access full features</Text>
          </View>
        )}

        {/* Quick Stats */}
        {!isGuest && (
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: bgCard, borderColor: borderColor }]}>
              <Feather name="map" size={24} color={successColor} />
              <Text style={[styles.statValue, { color: textMain }]}>{trips.length}</Text>
              <Text style={[styles.statLabel, { color: textSub }]}>Total Trips</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: bgCard, borderColor: borderColor }]}>
              <Feather name="activity" size={24} color={warningColor} />
              <Text style={[styles.statValue, { color: textMain }]}>{active.length}</Text>
              <Text style={[styles.statLabel, { color: textSub }]}>Active</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: bgCard, borderColor: borderColor }]}>
              <Feather name="calendar" size={24} color={accentColor} />
              <Text style={[styles.statValue, { color: textMain }]}>{upcoming.length}</Text>
              <Text style={[styles.statLabel, { color: textSub }]}>Upcoming</Text>
            </View>
          </View>
        )}

        {/* Features Section */}
        <View style={styles.featuresSection}>
          <Text style={[styles.sectionTitle, { color: textMain }]}>Travel Safety Hub</Text>

          {sections.map((section) => (
            <TouchableOpacity
              key={section.id}
              style={[styles.featureCard, { backgroundColor: bgCard, borderColor: borderColor }]}
              onPress={() => handleSectionClick(section.id, section.status)}
              disabled={section.status === "disabled"}
              activeOpacity={0.8}
            >
              <View
                style={[styles.featureCardIcon, { backgroundColor: section.color + "20" }]}
              >
                <Feather name={section.icon as any} size={24} color={section.color} />
              </View>

              <View style={styles.featureCardContent}>
                <View style={styles.featureCardHeader}>
                  <Text style={[styles.featureCardTitle, { color: textMain }]}>{section.title}</Text>
                  {section.badge && (
                    <Badge variant="secondary" style={styles.featureCardBadge}>
                      {section.badge}
                    </Badge>
                  )}
                  {section.status === "disabled" && (
                    <Badge variant="destructive">Login</Badge>
                  )}
                  {section.status === "limited" && (
                    <Badge variant="outline">Limited</Badge>
                  )}
                </View>
                <Text style={[styles.featureCardDesc, { color: textSub }]}>
                  {section.description}
                </Text>
              </View>

              <Feather name="chevron-right" size={20} color={textSub} />
            </TouchableOpacity>
          ))}
        </View>

        {/* SOS Button */}
        {hasActiveTour && (
          <TouchableOpacity
            style={[styles.sosButton, { backgroundColor: dangerColor }]}
            onPress={() => setShowSOS(true)}
          >
            <Feather name="alert-circle" size={24} color="#ffffff" />
            <Text style={styles.sosButtonText}>Emergency SOS</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgContent }]} edges={["top"]}>
      <TopNavBar />

      {/* Main Content View */}
      {viewMode === "home" && <HomeContent />}
      {viewMode === "tour" && touristIdForTourMode && (
        <ActivatedTourMode
          touristId={touristIdForTourMode}
          theme={theme}
          onShowSOS={() => setShowSOS(true)}
        />
      )}
      {viewMode === "chat" && (
        <Chatbot theme={theme} />
      )}
      {viewMode === "community" && (
        <CommunityHub theme={theme} />
      )}
      {viewMode === "profile" && (
        <ProfileHub
          userEmail={userEmail || ""}
          userPhone={userPhone || ""}
          theme={theme}
          onLogout={onLogout}
        />
      )}

      {/* Bottom Tab Navigation */}
      <View style={[styles.tabBar, { backgroundColor: bgHeader, borderTopColor: borderColor }]}>
        {["home", "tour", "chat", "community", "profile"].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabItem, viewMode === tab && styles.tabItemActive]}
            onPress={() => setViewMode(tab as any)}
          >
            <Feather
              name={
                tab === "home"
                  ? "home"
                  : tab === "tour"
                  ? "map"
                  : tab === "chat"
                  ? "message-circle"
                  : tab === "community"
                  ? "users"
                  : "user"
              }
              size={20}
              color={viewMode === tab ? accentColor : textSub}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: viewMode === tab ? accentColor : textSub },
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Floating Chatbot Button */}
      <TouchableOpacity
        style={[styles.floatingChatbot, { backgroundColor: accentColor }]}
        onPress={() => setShowChatbot(!showChatbot)}
        activeOpacity={0.8}
      >
        <Feather name={showChatbot ? "x" : "message-circle"} size={24} color="#ffffff" />
      </TouchableOpacity>

      {/* Sidebar Modal */}
      <Modal visible={sidebarOpen} animationType="fade" transparent>
        <View style={styles.sidebarOverlay}>
          <TouchableOpacity
            style={styles.sidebarBackdrop}
            onPress={() => setSidebarOpen(false)}
          />
          <SidebarComponent />
        </View>
      </Modal>

      {/* Trips Modal */}
      <Modal visible={showTrips} animationType="slide" transparent onRequestClose={() => setShowTrips(false)}>
        <View style={[styles.modalContainer, { backgroundColor: bgContent }]}>
          <View style={[styles.modalHeader, { backgroundColor: bgHeader, borderBottomColor: borderColor }]}>
            <Text style={[styles.modalTitle, { color: textMain }]}>Your Trips</Text>
            <TouchableOpacity onPress={() => setShowTrips(false)}>
              <Feather name="x" size={24} color={textMain} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {active.length > 0 && (
              <>
                <Text style={[styles.tripSectionTitle, { color: textMain }]}>Active Trips</Text>
                {active.map((t) => {
                  const daysLeft = Math.max(0, daysBetween(todayISO, t.endDate));
                  return (
                    <View key={t.tid} style={[styles.tripCard, { backgroundColor: bgCard, borderColor: successColor }]}>
                      <View style={styles.tripCardTop}>
                        <Text style={[styles.tripCardTitle, { color: textMain }]}>
                          {t.destination || "Unknown Destination"}
                        </Text>
                        <Badge variant="secondary" style={{ backgroundColor: successColor }}>
                          Active
                        </Badge>
                      </View>
                      <Text style={[styles.tripCardDate, { color: textSub }]}>
                        {t.startDate} → {t.endDate}
                      </Text>
                      <Text style={[styles.tripCardInfo, { color: textSub }]}>
                        Ends in {daysLeft} day{daysLeft === 1 ? "" : "s"}
                      </Text>
                      <Text style={[styles.tripCardId, { color: textSub }]}>ID: {t.tid}</Text>
                    </View>
                  );
                })}
              </>
            )}

            {upcoming.length > 0 && (
              <>
                <Text style={[styles.tripSectionTitle, { color: textMain }]}>Upcoming Trips</Text>
                {upcoming.map((t) => {
                  const daysUntil = Math.max(0, daysBetween(todayISO, t.startDate));
                  return (
                    <View key={t.tid} style={[styles.tripCard, { backgroundColor: bgCard, borderColor: accentColor }]}>
                      <View style={styles.tripCardTop}>
                        <Text style={[styles.tripCardTitle, { color: textMain }]}>
                          {t.destination || "Unknown Destination"}
                        </Text>
                        <Badge variant="outline">Scheduled</Badge>
                      </View>
                      <Text style={[styles.tripCardDate, { color: textSub }]}>
                        {t.startDate} → {t.endDate}
                      </Text>
                      <Text style={[styles.tripCardInfo, { color: textSub }]}>
                        Starts in {daysUntil} day{daysUntil === 1 ? "" : "s"}
                      </Text>
                      <Text style={[styles.tripCardId, { color: textSub }]}>ID: {t.tid}</Text>
                    </View>
                  );
                })}
              </>
            )}

            {expired.length > 0 && (
              <>
                <Text style={[styles.tripSectionTitle, { color: textMain }]}>Past Trips</Text>
                {expired.map((t) => (
                  <View key={t.tid} style={[styles.tripCard, { backgroundColor: bgCard, borderColor: textSub + "30" }]}>
                    <View style={styles.tripCardTop}>
                      <Text style={[styles.tripCardTitle, { color: textSub }]}>
                        {t.destination || "Unknown Destination"}
                      </Text>
                      <Badge variant="destructive">Expired</Badge>
                    </View>
                    <Text style={[styles.tripCardDate, { color: textSub }]}>
                      {t.startDate} → {t.endDate}
                    </Text>
                    <Text style={[styles.tripCardId, { color: textSub }]}>ID: {t.tid}</Text>
                  </View>
                ))}
              </>
            )}

            {trips.length === 0 && (
              <View style={styles.emptyState}>
                <Feather name="inbox" size={48} color={textSub} />
                <Text style={[styles.emptyStateText, { color: textSub }]}>No trips yet</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Profile Modal */}
      <Modal visible={showProfile} animationType="slide" transparent onRequestClose={() => setShowProfile(false)}>
        <View style={[styles.modalContainer, { backgroundColor: bgContent }]}>
          <View style={[styles.modalHeader, { backgroundColor: bgHeader, borderBottomColor: borderColor }]}>
            <Text style={[styles.modalTitle, { color: textMain }]}>Profile</Text>
            <TouchableOpacity onPress={() => setShowProfile(false)}>
              <Feather name="x" size={24} color={textMain} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.profileModalContent}>
            <View style={[styles.profileCard, { backgroundColor: bgCard, borderColor: borderColor }]}>
              <View style={[styles.profileLargeAvatar, { backgroundColor: accentColor }]}>
                <Feather name="user" size={40} color="#ffffff" />
              </View>

              <Text style={[styles.profileModalName, { color: textMain }]}>
                {userPhone || "Guest User"}
              </Text>
              <Text style={[styles.profileModalEmail, { color: textSub }]}>
                {userEmail || "Not signed in"}
              </Text>

              {!isGuest && (
                <View style={[styles.profileStats, { borderTopColor: borderColor }]}>
                  <View style={styles.profileStatItem}>
                    <Text style={[styles.profileStatValue, { color: textMain }]}>{trips.length}</Text>
                    <Text style={[styles.profileStatLabel, { color: textSub }]}>Trips</Text>
                  </View>
                  <View style={[styles.profileStatDivider, { backgroundColor: borderColor }]} />
                  <View style={styles.profileStatItem}>
                    <Text style={[styles.profileStatValue, { color: textMain }]}>{hasPid ? "✓" : "✗"}</Text>
                    <Text style={[styles.profileStatLabel, { color: textSub }]}>ID Status</Text>
                  </View>
                  <View style={[styles.profileStatDivider, { backgroundColor: borderColor }]} />
                  <View style={styles.profileStatItem}>
                    <Text style={[styles.profileStatValue, { color: textMain }]}>{active.length}</Text>
                    <Text style={[styles.profileStatLabel, { color: textSub }]}>Active</Text>
                  </View>
                </View>
              )}

              {!isGuest && (
                <View style={styles.profileActions}>
                  <TouchableOpacity
                    style={[styles.profileActionBtn, { backgroundColor: accentColor }]}
                    onPress={() => {
                      setShowProfile(false);
                      onNavigate("personal-id");
                    }}
                  >
                    <Feather name="shield" size={18} color="#ffffff" />
                    <Text style={styles.profileActionBtnText}>View ID</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.profileActionBtn, { backgroundColor: warningColor }]}
                    onPress={() => {
                      setShowProfile(false);
                      onNavigate("personal-safety");
                    }}
                  >
                    <Feather name="heart" size={18} color="#ffffff" />
                    <Text style={styles.profileActionBtnText}>Safety</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.profileActionBtn, { backgroundColor: dangerColor }]}
                    onPress={() => {
                      setShowProfile(false);
                      onLogout?.();
                    }}
                  >
                    <Feather name="log-out" size={18} color="#ffffff" />
                    <Text style={styles.profileActionBtnText}>Logout</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* SOS Modal */}
      <Modal visible={showSOS} transparent onRequestClose={() => setShowSOS(false)}>
        <SOSEmergency onClose={() => setShowSOS(false)} />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // ─── Main Container ─────────────────────────────────────────────────────
  container: {
    flex: 1,
  },

  // ─── Top Navigation ─────────────────────────────────────────────────────
  topNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  navBtn: {
    padding: 8,
    position: "relative",
  },
  navTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 1,
  },
  navSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  navRightGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  navBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  navBadgeText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "700",
  },
  navAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  navAvatarText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 14,
  },

  // ─── Content ────────────────────────────────────────────────────────────
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },

  welcomeBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    marginTop: 8,
  },
  welcomeTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
  },
  welcomeSubtitle: {
    fontSize: 13,
    color: "#ffffff",
    marginTop: 4,
    opacity: 0.9,
  },
  activeTourBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
  },
  infoBannerText: {
    marginLeft: 12,
    fontWeight: "600",
    fontSize: 13,
  },

  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 6,
  },
  statLabel: {
    fontSize: 11,
    marginTop: 4,
  },

  // ─── Features Section ───────────────────────────────────────────────────
  featuresSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  featureCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginBottom: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  featureCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  featureCardContent: {
    flex: 1,
  },
  featureCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  featureCardTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginRight: 8,
  },
  featureCardBadge: {
    marginLeft: "auto",
  },
  featureCardDesc: {
    fontSize: 12,
  },

  sosButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 10,
    marginBottom: 20,
  },
  sosButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },

  // ─── Tab Bar ────────────────────────────────────────────────────────────
  tabBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    paddingVertical: 8,
    paddingBottom: 12,
  },
  tabItem: {
    alignItems: "center",
    padding: 8,
  },
  tabItemActive: {},
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
  },

  // ─── Floating Chatbot Button ────────────────────────────────────────────
  floatingChatbot: {
    position: "absolute",
    bottom: 80,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },

  // ─── Sidebar ────────────────────────────────────────────────────────────
  sidebarOverlay: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  sidebarBackdrop: {
    flex: 1,
  },
  sidebar: {
    width: "75%",
    maxWidth: 320,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  sidebarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
  },
  sidebarContent: {
    paddingVertical: 8,
  },
  sidebarProfileSection: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  profileName: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 12,
  },
  sidebarMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
  },
  sidebarMenuIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  sidebarMenuTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  sidebarMenuDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  sidebarFooter: {
    borderTopWidth: 1,
    padding: 12,
  },
  sidebarFooterBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginVertical: 4,
    borderRadius: 8,
  },
  sidebarFooterBtnText: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 12,
  },

  // ─── Modals ─────────────────────────────────────────────────────────────
  modalContainer: {
    flex: 1,
    paddingTop: 0,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  modalContent: {
    padding: 16,
    paddingBottom: 32,
  },

  // ─── Trips Modal ────────────────────────────────────────────────────────
  tripSectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 8,
  },
  tripCard: {
    padding: 14,
    marginBottom: 10,
    borderRadius: 10,
    borderWidth: 2,
  },
  tripCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  tripCardTitle: {
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
  },
  tripCardDate: {
    fontSize: 13,
    marginBottom: 2,
  },
  tripCardInfo: {
    fontSize: 12,
    marginBottom: 4,
  },
  tripCardId: {
    fontSize: 11,
    marginTop: 4,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 12,
  },

  // ─── Profile Modal ──────────────────────────────────────────────────────
  profileModalContent: {
    padding: 16,
    paddingBottom: 32,
  },
  profileCard: {
    alignItems: "center",
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  profileLargeAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  profileModalName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  profileModalEmail: {
    fontSize: 14,
    marginBottom: 16,
  },
  profileStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    paddingTop: 16,
    borderTopWidth: 1,
  },
  profileStatItem: {
    alignItems: "center",
  },
  profileStatValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  profileStatLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  profileStatDivider: {
    width: 1,
    height: 30,
  },
  profileActions: {
    width: "100%",
    marginTop: 16,
    gap: 8,
  },
  profileActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
  },
  profileActionBtnText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 8,
  },
});
