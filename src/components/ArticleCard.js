import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';

const formatDateTR = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
};

export default function ArticleCard({ article, onPress, onToggleFavorite, theme }) {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: theme.isDark ? 0 : 1,
        },
        article.is_read && styles.cardRead,
      ]}
      onPress={() => onPress(article)}
    >
      <View style={styles.cardTop}>
        <View style={styles.metaLeft}>
          <Text style={[styles.authorName, { color: theme.accent }]}>
            {article.author_name}
          </Text>
          <Text style={[styles.paperBadge, { color: theme.textMuted }]}>
            {article.newspaper} • {formatDateTR(article.published_date)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.starBtn}
          onPress={() => onToggleFavorite(article)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text
            style={[
              styles.starIcon,
              { color: article.is_favorite ? theme.fav : theme.textSubtle },
            ]}
          >
            {article.is_favorite ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.articleTitle, { color: theme.text }]}>
        {article.title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardRead: {
    opacity: 0.6,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  metaLeft: {
    flex: 1,
    paddingRight: 10,
  },
  authorName: {
    fontSize: 13,
    fontWeight: '600',
  },
  paperBadge: {
    fontSize: 11,
    marginTop: 2,
  },
  starBtn: {
    paddingHorizontal: 4,
  },
  starIcon: {
    fontSize: 22,
  },
  articleTitle: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
});