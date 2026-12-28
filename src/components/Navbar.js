import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';

export default function Navbar({
  onGoHome,
  onOpenCalendar,
  onToggleFavoritesView,
  showFavoritesOnly,
  selectedDate,
  onRefresh,
  isReading,
  theme,
  onToggleTheme,
}) {
  return (
    <View
      style={[
        styles.navbar,
        { backgroundColor: theme.bg, borderBottomColor: theme.border },
      ]}
    >
      <TouchableOpacity style={styles.navLeft} onPress={onGoHome}>
        <View style={styles.logoWrapper}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.navLogo}
            resizeMode="cover"
          />
        </View>
        <Text style={[styles.navBrand, { color: theme.text }]}>Gasste</Text>
      </TouchableOpacity>

      <View style={styles.navRight}>
        <TouchableOpacity
          style={[styles.iconButton, { backgroundColor: theme.surface }]}
          onPress={onToggleTheme}
        >
          <Text style={styles.iconText}>{theme.isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.iconButton,
            { backgroundColor: selectedDate ? theme.accentDark : theme.surface },
          ]}
          onPress={onOpenCalendar}
        >
          <Text style={styles.iconText}>📅</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.iconButton,
            { backgroundColor: showFavoritesOnly ? theme.favBg : theme.surface },
          ]}
          onPress={onToggleFavoritesView}
        >
          <Text
            style={[
              styles.starText,
              { color: showFavoritesOnly ? theme.favText : theme.fav },
            ]}
          >
            {showFavoritesOnly ? '★' : '☆'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.homeButton, { backgroundColor: theme.surface }]}
          onPress={onGoHome}
        >
          <Text style={[styles.homeButtonText, { color: theme.text }]}>Anasayfa</Text>
        </TouchableOpacity>

        {!isReading && (
          <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
            <Text style={[styles.refreshText, { color: theme.accent }]}>↻</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#4A9BE2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navLogo: {
    width: 32,
    height: 32,
    transform: [{ scale: 1.5 }],
  },
  navBrand: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  iconButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },
  iconText: {
    fontSize: 13,
  },
  starText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  homeButton: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  homeButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  refreshButton: {
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  refreshText: {
    fontSize: 18,
    fontWeight: '700',
  },
});