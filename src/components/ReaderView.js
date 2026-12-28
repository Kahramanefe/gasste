import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';

const formatDateTR = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
};

export default function ReaderView({ article, onToggleFavorite, theme }) {
  return (
    <ScrollView contentContainerStyle={styles.readerContent}>
      <View style={styles.topRow}>
        <Text style={[styles.readerPaper, { color: theme.textMuted }]}>
          {article.newspaper}
        </Text>
        <TouchableOpacity
          style={[
            styles.favBadge,
            { backgroundColor: article.is_favorite ? theme.favBg : theme.surface },
          ]}
          onPress={() => onToggleFavorite(article)}
        >
          <Text
            style={[
              styles.favText,
              { color: article.is_favorite ? theme.favText : theme.fav },
            ]}
          >
            {article.is_favorite ? '★ Favorilerden Çıkar' : '☆ Favorilere Ekle'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.readerTitle, { color: theme.text }]}>
        {article.title}
      </Text>
      <Text style={[styles.readerAuthor, { color: theme.accent }]}>
        {article.author_name}
      </Text>
      <Text style={[styles.readerDate, { color: theme.textSubtle }]}>
        {formatDateTR(article.published_date)}
      </Text>
      <View style={[styles.divider, { backgroundColor: theme.divider }]} />
      <Text style={[styles.readerBody, { color: theme.textBody }]}>
        {article.content}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  readerContent: {
    padding: 20,
    paddingBottom: 50,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  readerPaper: {
    fontSize: 13,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  favBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  favText: {
    fontSize: 12,
    fontWeight: '700',
  },
  readerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    lineHeight: 30,
    marginBottom: 10,
  },
  readerAuthor: {
    fontSize: 15,
    fontWeight: '600',
  },
  readerDate: {
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  readerBody: {
    fontSize: 17,
    lineHeight: 28,
  },
});