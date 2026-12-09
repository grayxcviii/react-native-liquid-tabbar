import { useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  ChatCircleDotsIcon,
  ClockIcon,
  CompassIcon,
  HandWavingIcon,
  HouseIcon,
  MapPinIcon,
  PlusIcon,
  UserCircleIcon,
  type Icon as PhosphorIcon,
} from 'phosphor-react-native';
import {
  LiquidTabBar,
  useLiquidTabBarInset,
  type LiquidTabBarItem,
} from 'react-native-liquid-tabbar';

/** Same moderate scale ComeCrew uses (react-native-size-matters' ms). */
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const ms = (size: number) =>
  size + ((Math.min(screenWidth, screenHeight) / 350) * size - size) * 0.5;

/** ComeCrew's light palette. */
const colors = {
  primary: '#FF5A36',
  primaryDark: '#B52603',
  background: '#FEFEFD',
  surface: '#F4F4F2',
  surfaceMuted: '#EEEEEC',
  card: '#FFFFFF',
  text: '#1A1C1B',
  textWarm: '#5B403A',
  textSecondary: '#5F5E5E',
  white: '#FFFFFF',
  black: '#000000',
};

/** Focused tabs use the filled weight of the same icon, as in ComeCrew. */
const icon =
  (Icon: PhosphorIcon) =>
  ({
    focused,
    color,
    size,
  }: {
    focused: boolean;
    color: string;
    size: number;
  }) => (
    <Icon size={size} weight={focused ? 'fill' : 'regular'} color={color} />
  );

const renderPlus = ({ color, size }: { color: string; size: number }) => (
  <PlusIcon size={size} weight="bold" color={color} />
);

const ITEMS: LiquidTabBarItem[] = [
  { key: 'home', label: 'Home', icon: icon(HouseIcon) },
  { key: 'discover', label: 'Discover', icon: icon(CompassIcon) },
  { key: 'connect', label: 'Connect', icon: icon(HandWavingIcon) },
  {
    key: 'chats',
    label: 'Chats',
    icon: icon(ChatCircleDotsIcon),
    badge: true,
    accessibilityLabel: 'Chats, unread messages',
  },
  { key: 'profile', label: 'Profile', icon: icon(UserCircleIcon) },
];

interface Activity {
  title: string;
  category: string;
  emoji: string;
  when: string;
  place: string;
  distance: string;
  host: string;
  count: number;
  capacity: number;
  image: ImageSourcePropType;
}

const ACTIVITIES: Activity[] = [
  {
    title: 'Sunset run around West Lake',
    category: 'Running',
    emoji: '🏃',
    when: 'Now • until 18:30',
    place: 'Thanh Nien Road',
    distance: '1.2 km',
    host: 'Minh',
    count: 6,
    capacity: 10,
    image: require('../assets/images/running.jpg'),
  },
  {
    title: 'Slow coffee & sketching',
    category: 'Coffee',
    emoji: '☕',
    when: 'Today • 16:00',
    place: 'Cong Caphe, Trang Tien',
    distance: '0.8 km',
    host: 'Linh',
    count: 3,
    capacity: 5,
    image: require('../assets/images/coffee.jpg'),
  },
  {
    title: 'Badminton doubles, all levels',
    category: 'Badminton',
    emoji: '🏸',
    when: 'Today • 18:30',
    place: 'Cau Giay Sports Hall',
    distance: '3.4 km',
    host: 'Huy',
    count: 3,
    capacity: 4,
    image: require('../assets/images/badminton.jpg'),
  },
  {
    title: 'Old Quarter street food crawl',
    category: 'Food',
    emoji: '🍜',
    when: 'Today • 19:00',
    place: 'Ta Hien Street',
    distance: '1.9 km',
    host: 'Trang',
    count: 7,
    capacity: 12,
    image: require('../assets/images/food.jpg'),
  },
  {
    title: 'Five-a-side, need two more',
    category: 'Football',
    emoji: '⚽',
    when: 'Tomorrow • 17:00',
    place: 'My Dinh Pitch 3',
    distance: '6.1 km',
    host: 'Nam',
    count: 8,
    capacity: 10,
    image: require('../assets/images/football.jpg'),
  },
  {
    title: 'Golden hour photo walk',
    category: 'Photography',
    emoji: '📷',
    when: 'Sat • 16:30',
    place: 'Long Bien Bridge',
    distance: '2.6 km',
    host: 'An',
    count: 4,
    capacity: 8,
    image: require('../assets/images/photography.jpg'),
  },
  {
    title: 'English–Vietnamese exchange',
    category: 'Language',
    emoji: '💬',
    when: 'Sat • 10:00',
    place: 'Tranquil Books & Coffee',
    distance: '1.5 km',
    host: 'Mai',
    count: 9,
    capacity: 14,
    image: require('../assets/images/language.jpg'),
  },
];

const CATEGORIES = [
  'All',
  'Running',
  'Coffee',
  'Food',
  'Badminton',
  'Football',
];

function ActivityCard({ activity }: { activity: Activity }) {
  const left = activity.capacity - activity.count;
  return (
    <View style={styles.card}>
      <View style={styles.hero}>
        <Image source={activity.image} style={styles.heroImage} />
        <Svg style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="heroShade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.35" stopColor={colors.black} stopOpacity="0" />
              <Stop offset="1" stopColor={colors.black} stopOpacity="0.6" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#heroShade)" />
        </Svg>
        <View style={styles.heroTop}>
          <View style={styles.heroChip}>
            <ClockIcon size={ms(13)} weight="bold" color={colors.primary} />
            <Text style={[styles.heroChipText, styles.heroChipTime]}>
              {activity.when}
            </Text>
          </View>
          <View style={styles.heroChip}>
            <Text style={styles.heroEmoji}>{activity.emoji}</Text>
            <Text style={styles.heroChipText}>{activity.category}</Text>
          </View>
        </View>
        <View style={styles.heroBottom}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>Hosted by {activity.host}</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View>
          <Text style={styles.cardTitle}>{activity.title}</Text>
          <View style={styles.locationRow}>
            <MapPinIcon size={ms(15)} weight="fill" color={colors.primary} />
            <Text style={styles.locationText}>
              {activity.place} ({activity.distance})
            </Text>
          </View>
        </View>

        <View style={styles.capacity}>
          <View style={styles.capacityLabels}>
            <Text style={styles.capacityCount}>
              {activity.count} of {activity.capacity} people
            </Text>
            <Text style={styles.capacityLeft}>
              {left} {left === 1 ? 'spot' : 'spots'} left
            </Text>
          </View>
          <View style={styles.capacityTrack}>
            <View
              style={[
                styles.capacityFill,
                { width: `${(activity.count / activity.capacity) * 100}%` },
              ]}
            />
          </View>
        </View>

        <View style={styles.cardBottom}>
          <Text style={styles.metaText}>Free • Meet at the entrance</Text>
          <Pressable style={styles.joinButton}>
            <Text style={styles.joinText}>Join</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function Screen() {
  const [index, setIndex] = useState(1);
  const [showAction, setShowAction] = useState(true);
  const insets = useSafeAreaInsets();
  const tabBarInset = useLiquidTabBarInset();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + ms(12),
            paddingBottom: tabBarInset + ms(24),
          },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.locationRow}>
            <MapPinIcon size={ms(14)} weight="fill" color={colors.primary} />
            <Text style={styles.headerPlace}>Central Hanoi</Text>
          </View>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{ITEMS[index]?.label}</Text>
            {/* The "+" button is optional: leave out `actionButton` to hide it. */}
            <View style={styles.toggle}>
              <Text style={styles.toggleLabel}>+ button</Text>
              <Switch
                value={showAction}
                onValueChange={setShowAction}
                trackColor={{ true: colors.primary }}
                accessibilityLabel="Show + button"
              />
            </View>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {CATEGORIES.map((category, i) => (
            <View
              key={category}
              style={[styles.chip, i === 0 && styles.chipActive]}
            >
              <Text style={[styles.chipText, i === 0 && styles.chipTextActive]}>
                {category}
              </Text>
            </View>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Happening near you</Text>
        {ACTIVITIES.map((activity) => (
          <ActivityCard key={activity.title} activity={activity} />
        ))}
      </ScrollView>
      {/* Keeps scrolled content from running under the status bar. */}
      <View
        pointerEvents="none"
        style={[styles.statusBarCover, { height: insets.top }]}
      />

      <LiquidTabBar
        items={ITEMS}
        activeIndex={index}
        onIndexChange={setIndex}
        labelStyle={styles.tabLabel}
        actionButton={
          showAction
            ? {
                accessibilityLabel: 'Create activity',
                icon: renderPlus,
                onPress: () => Alert.alert('Create activity'),
              }
            : undefined
        }
      />
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <Screen />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const SCREEN_PADDING = ms(16);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: ms(16),
  },
  statusBarCover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(254, 254, 253, 0.94)',
  },
  header: {
    paddingHorizontal: SCREEN_PADDING,
    gap: ms(2),
  },
  headerPlace: {
    fontFamily: 'Inter-SemiBold',
    fontSize: ms(13),
    lineHeight: ms(17),
    color: colors.textSecondary,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ms(8),
  },
  toggleLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: ms(13),
    lineHeight: ms(17),
    color: colors.textSecondary,
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: ms(28),
    lineHeight: ms(34),
    letterSpacing: -0.6,
    color: colors.text,
  },
  chips: {
    paddingHorizontal: SCREEN_PADDING,
    gap: ms(8),
  },
  chip: {
    paddingHorizontal: ms(14),
    paddingVertical: ms(8),
    borderRadius: ms(999),
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.text,
  },
  chipText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: ms(13),
    lineHeight: ms(17),
    color: colors.text,
  },
  chipTextActive: {
    color: colors.white,
  },
  sectionTitle: {
    paddingHorizontal: SCREEN_PADDING,
    marginTop: ms(4),
    fontFamily: 'Inter-SemiBold',
    fontSize: ms(16),
    lineHeight: ms(21),
    letterSpacing: -0.3,
    color: colors.text,
  },
  card: {
    marginHorizontal: SCREEN_PADDING,
    borderRadius: ms(16),
    backgroundColor: colors.card,
    shadowColor: colors.black,
    shadowOpacity: 0.09,
    shadowRadius: ms(14),
    shadowOffset: { width: 0, height: ms(4) },
  },
  hero: {
    height: ms(160),
    borderTopLeftRadius: ms(16),
    borderTopRightRadius: ms(16),
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  heroTop: {
    position: 'absolute',
    top: ms(12),
    left: ms(12),
    right: ms(12),
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ms(6),
  },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ms(4),
    paddingHorizontal: ms(10),
    paddingVertical: ms(5),
    borderRadius: ms(999),
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  heroEmoji: {
    fontSize: ms(10),
  },
  heroChipText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: ms(11),
    lineHeight: ms(14),
    color: colors.text,
  },
  heroChipTime: {
    color: colors.primary,
  },
  heroBottom: {
    position: 'absolute',
    left: ms(12),
    right: ms(12),
    bottom: ms(12),
    flexDirection: 'row',
  },
  heroBadge: {
    paddingHorizontal: ms(8),
    paddingVertical: ms(3),
    borderRadius: ms(6),
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  heroBadgeText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: ms(11),
    lineHeight: ms(14),
    color: colors.white,
  },
  cardBody: {
    gap: ms(10),
    padding: ms(14),
  },
  cardTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: ms(15.5),
    lineHeight: ms(20),
    letterSpacing: -0.3,
    color: colors.text,
  },
  locationRow: {
    marginTop: ms(4),
    flexDirection: 'row',
    alignItems: 'center',
    gap: ms(4),
  },
  locationText: {
    flexShrink: 1,
    fontFamily: 'Inter-Regular',
    fontSize: ms(11.5),
    lineHeight: ms(15),
    color: colors.textWarm,
  },
  capacity: {
    gap: ms(6),
  },
  capacityLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  capacityCount: {
    fontFamily: 'Inter-SemiBold',
    fontSize: ms(11),
    lineHeight: ms(14),
    color: colors.text,
  },
  capacityLeft: {
    fontFamily: 'Inter-Bold',
    fontSize: ms(11),
    lineHeight: ms(14),
    color: colors.primaryDark,
  },
  capacityTrack: {
    height: ms(8),
    borderRadius: ms(4),
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
  },
  capacityFill: {
    height: '100%',
    borderRadius: ms(4),
    backgroundColor: colors.primary,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ms(12),
  },
  metaText: {
    flexShrink: 1,
    fontFamily: 'Inter-Regular',
    fontSize: ms(11.5),
    lineHeight: ms(15),
    color: colors.textSecondary,
  },
  joinButton: {
    paddingHorizontal: ms(18),
    paddingVertical: ms(9),
    borderRadius: ms(999),
    backgroundColor: colors.primary,
  },
  joinText: {
    fontFamily: 'Inter-Bold',
    fontSize: ms(13),
    lineHeight: ms(17),
    color: colors.white,
  },
  tabLabel: {
    fontFamily: 'Inter-Bold',
  },
});
