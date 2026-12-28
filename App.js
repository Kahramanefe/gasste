import React, { useEffect, useState } from 'react';
import { registerForPushNotifications } from './src/notifications';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
  Platform,
  BackHandler,
} from 'react-native';
import { supabase } from './src/supabase';
import { darkTheme, lightTheme } from './src/theme';
import SplashScreen from './src/components/SplashScreen';
import Navbar from './src/components/Navbar';
import CalendarModal from './src/components/CalendarModal';
import ArticleCard from './src/components/ArticleCard';
import ReaderView from './src/components/ReaderView';

const formatDateTR = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
};

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const theme = isDark ? darkTheme : lightTheme;

  const [showSplash, setShowSplash] = useState(true);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPaper, setSelectedPaper] = useState('Tümü');
  const [selectedDate, setSelectedDate] = useState(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [activeArticle, setActiveArticle] = useState(null);

  const fetchArticles = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('published_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(150);

    if (!error && data) {
      setArticles(data);
    }
    setLoading(false);
  };

  useEffect(() => {
  fetchArticles();
  registerForPushNotifications().catch(() => {});
}, []);

  const goHome = () => {
    setActiveArticle(null);
    setShowFavoritesOnly(false);
    setSelectedPaper('Tümü');
    setSelectedDate(null);
  };

  useEffect(() => {
    const onBackPress = () => {
      if (calendarVisible) {
        setCalendarVisible(false);
        return true;
      }
      if (activeArticle) {
        setActiveArticle(null);
        return true;
      }
      if (showFavoritesOnly || selectedPaper !== 'Tümü' || selectedDate) {
        goHome();
        return true;
      }
      return false;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [calendarVisible, activeArticle, showFavoritesOnly, selectedPaper, selectedDate]);

  const markAsRead = async (article) => {
    setActiveArticle(article);
    if (!article.is_read) {
      await supabase
        .from('articles')
        .update({ is_read: true })
        .eq('id', article.id);

      setArticles((prev) =>
        prev.map((item) =>
          item.id === article.id ? { ...item, is_read: true } : item
        )
      );
    }
  };

  const toggleFavorite = async (article) => {
    const newValue = !article.is_favorite;
    await supabase
      .from('articles')
      .update({ is_favorite: newValue })
      .eq('id', article.id);

    setArticles((prev) =>
      prev.map((item) =>
        item.id === article.id ? { ...item, is_favorite: newValue } : item
      )
    );

    if (activeArticle && activeArticle.id === article.id) {
      setActiveArticle({ ...activeArticle, is_favorite: newValue });
    }
  };

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  const newspapers = ['Tümü', ...new Set(articles.map((a) => a.newspaper))];
  const availableDates = [...new Set(articles.map((a) => a.published_date))].sort(
    (a, b) => (a < b ? 1 : -1)
  );

  const filteredArticles = articles.filter((item) => {
    if (showFavoritesOnly && !item.is_favorite) return false;
    if (selectedDate && item.published_date !== selectedDate) return false;
    if (selectedPaper !== 'Tümü' && item.newspaper !== selectedPaper) return false;
    return true;
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.statusBarStyle} backgroundColor={theme.bg} />

      <Navbar
        onGoHome={goHome}
        onOpenCalendar={() => setCalendarVisible(true)}
        onToggleFavoritesView={() => {
          setActiveArticle(null);
          setShowFavoritesOnly((prev) => !prev);
        }}
        showFavoritesOnly={showFavoritesOnly}
        selectedDate={selectedDate}
        onRefresh={fetchArticles}
        isReading={!!activeArticle}
        theme={theme}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <CalendarModal
        visible={calendarVisible}
        onClose={() => setCalendarVisible(false)}
        availableDates={availableDates}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        theme={theme}
      />

      {activeArticle ? (
        <ReaderView
          article={activeArticle}
          onToggleFavorite={toggleFavorite}
          theme={theme}
        />
      ) : (
        <>
          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterContainer}
            >
              {newspapers.map((paper) => {
                const active = selectedPaper === paper;
                return (
                  <TouchableOpacity
                    key={paper}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? theme.accent : theme.surface,
                        borderColor: theme.border,
                        borderWidth: theme.isDark || active ? 0 : 1,
                      },
                    ]}
                    onPress={() => setSelectedPaper(paper)}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        {
                          color: active ? theme.accentText : theme.textMuted,
                          fontWeight: active ? '700' : '500',
                        },
                      ]}
                    >
                      {paper}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {(showFavoritesOnly || selectedDate) && (
            <View style={styles.activeInfoBar}>
              <Text style={[styles.activeInfoText, { color: theme.fav }]}>
                {showFavoritesOnly ? '★ Favoriler Köşesi' : 'Tüm Yazılar'}
                {selectedDate ? `  •  📅 ${formatDateTR(selectedDate)}` : ''}
              </Text>
            </View>
          )}

          {loading ? (
            <ActivityIndicator
              size="large"
              color={theme.accent}
              style={{ marginTop: 40 }}
            />
          ) : filteredArticles.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                {showFavoritesOnly
                  ? 'Henüz favori yazın yok. Yıldız ikonuna dokunarak ekleyebilirsin.'
                  : 'Bu filtreye uygun yazı bulunamadı.'}
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredArticles}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => (
                <ArticleCard
                  article={item}
                  onPress={markAsRead}
                  onToggleFavorite={toggleFavorite}
                  theme={theme}
                />
              )}
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  filterContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
  },
  filterText: {
    fontSize: 13,
  },
  activeInfoBar: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  activeInfoText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    paddingTop: 4,
  },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});