import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  Pressable,
} from 'react-native';

const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

const DAYS_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

const pad = (n) => (n < 10 ? `0${n}` : `${n}`);

export default function CalendarModal({
  visible,
  onClose,
  availableDates = [],
  selectedDate,
  onSelectDate,
  theme,
}) {
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const handleSelectDay = (day) => {
    const isoDate = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
    onSelectDate(isoDate);
    onClose();
  };

  const goToToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(todayIso);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.modalBox, { backgroundColor: theme.surface }]}>
          <View style={styles.header}>
            <TouchableOpacity
              style={[styles.arrowBtn, { backgroundColor: theme.surfaceAlt }]}
              onPress={prevMonth}
            >
              <Text style={[styles.arrowText, { color: theme.accent }]}>‹</Text>
            </TouchableOpacity>
            <Text style={[styles.monthTitle, { color: theme.text }]}>
              {MONTHS_TR[viewMonth]} {viewYear}
            </Text>
            <TouchableOpacity
              style={[styles.arrowBtn, { backgroundColor: theme.surfaceAlt }]}
              onPress={nextMonth}
            >
              <Text style={[styles.arrowText, { color: theme.accent }]}>›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {DAYS_TR.map((dayName) => (
              <Text
                key={dayName}
                style={[styles.weekDayText, { color: theme.textMuted }]}
              >
                {dayName}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((day, index) => {
              if (!day) {
                return <View key={`empty-${index}`} style={styles.dayCell} />;
              }

              const isoDate = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
              const isSelected = selectedDate === isoDate;
              const isToday = isoDate === todayIso;
              const hasArticles = availableDates.includes(isoDate);

              return (
                <TouchableOpacity
                  key={isoDate}
                  style={[
                    styles.dayCell,
                    isToday &&
                      !isSelected && {
                        borderWidth: 1.5,
                        borderColor: theme.todayBorder,
                        backgroundColor: theme.todayBg,
                      },
                    isSelected && { backgroundColor: theme.accent },
                  ]}
                  onPress={() => handleSelectDay(day)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      { color: theme.textBody },
                      isToday && !isSelected && { color: theme.fav, fontWeight: '700' },
                      isSelected && { color: theme.accentText, fontWeight: '700' },
                    ]}
                  >
                    {day}
                  </Text>
                  {hasArticles && (
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: theme.accent },
                        isToday && !isSelected && { backgroundColor: theme.fav },
                        isSelected && { backgroundColor: theme.accentText },
                      ]}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.footer, { borderTopColor: theme.divider }]}>
            <View style={styles.footerLeft}>
              <TouchableOpacity
                style={[styles.allDaysBtn, { backgroundColor: theme.surfaceAlt }]}
                onPress={() => {
                  onSelectDate(null);
                  onClose();
                }}
              >
                <Text style={[styles.allDaysText, { color: theme.accent }]}>
                  Tüm Günler
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.todayBtn,
                  {
                    backgroundColor: theme.todayBg,
                    borderColor: theme.todayBorder,
                  },
                ]}
                onPress={goToToday}
              >
                <Text style={[styles.todayBtnText, { color: theme.fav }]}>Bugün</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={[styles.closeBtnText, { color: theme.textMuted }]}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    borderRadius: 16,
    padding: 18,
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  arrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: -2,
  },
  monthTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekDayText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  dayText: {
    fontSize: 15,
    fontWeight: '500',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    position: 'absolute',
    bottom: 5,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  footerLeft: {
    flexDirection: 'row',
    gap: 8,
  },
  allDaysBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  allDaysText: {
    fontSize: 13,
    fontWeight: '600',
  },
  todayBtn: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  todayBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  closeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});