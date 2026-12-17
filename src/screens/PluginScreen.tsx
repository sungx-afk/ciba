import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { Colors } from '../theme/colors';

interface PluginScreenProps {
  navigation: any;
}

type BrowserGuide = {
  key: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  steps: string[];
};

/**
 * 各浏览器的安装步骤。
 * 第 2 步统一是「点插件图标 -> 登录」，因为插件取词依赖账号里的卡组与生词本。
 */
const BROWSER_GUIDES: BrowserGuide[] = [
  {
    key: 'safari',
    name: 'Safari 浏览器',
    icon: 'compass-outline',
    steps: [
      '点击「App Store」进入插件市场，搜索「糍粑看剧」即可安装。',
      '安装完成后，点击插件图标，登录后即可使用。',
    ],
  },
  {
    key: 'edge',
    name: 'Edge',
    icon: 'globe-outline',
    steps: [
      '打开 Edge 加载项商店，搜索「糍粑看剧」，点击「获取」即可安装。',
      '安装完成后，点击工具栏上的插件图标，登录后即可使用。',
    ],
  },
  {
    key: 'chrome',
    name: 'Chrome',
    icon: 'logo-chrome',
    steps: [
      '电脑访问 www.cibaen.com，按页面上的说明安装。',
      '安装完成后，点击工具栏上的插件图标，登录后即可使用。',
    ],
  },
];

/** 推荐片单：选中的项本地记住，下次进来仍高亮 */
const RECOMMENDED_DRAMAS = ['老友记', '摩登家庭', '生活大爆炸', '绝望主妇'];

const CHOSEN_DRAMAS_KEY = '@ciba_plugin_chosen_dramas';

export const PluginScreen: React.FC<PluginScreenProps> = ({ navigation }) => {
  const { isLoggedIn, user } = useAuth();
  /** 用户点选过的片单 */
  const [chosen, setChosen] = useState<string[]>([]);

  // 恢复上次的选择
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(CHOSEN_DRAMAS_KEY)
      .then((raw) => {
        if (!alive || !raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setChosen(parsed.filter((n) => typeof n === 'string'));
      })
      .catch(() => {
        /* 本地缓存损坏时忽略，按未选择处理 */
      });
    return () => {
      alive = false;
    };
  }, []);

  const toggleDrama = (name: string) => {
    setChosen((prev) => {
      const next = prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name];
      AsyncStorage.setItem(CHOSEN_DRAMAS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* 顶部栏：标题 + 登录入口 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle} numberOfLines={1}>
          糍粑看美剧学英语
        </Text>
        {isLoggedIn ? (
          <View style={styles.userChip}>
            <Ionicons name="person-circle-outline" size={15} color={Colors.primary} />
            <Text style={styles.userChipText} numberOfLines={1}>
              {user?.nickname || '已登录'}
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.loginBtn}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.8}
          >
            <Text style={styles.loginBtnText}>登录</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 说明 */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="desktop-outline" size={17} color={Colors.primary} />
            <Text style={styles.cardTitle}>电脑端浏览器插件安装说明</Text>
          </View>
          <Text style={styles.paragraph}>
            安装插件后，可在网页播放带英文字幕的影视剧时，截取字幕单词添加到生词本；
            在英文网页上还能划词翻译，一键把生词加进生词本。
          </Text>
        </View>

        {/* 分浏览器步骤 */}
        <View style={styles.card}>
          {BROWSER_GUIDES.map((guide, index) => (
            <View
              key={guide.key}
              style={[styles.browserBlock, index > 0 && styles.browserBlockDivider]}
            >
              <View style={styles.browserHead}>
                <Ionicons name={guide.icon} size={16} color={Colors.primary} />
                <Text style={styles.browserName}>{guide.name}</Text>
              </View>
              {guide.steps.map((step, stepIndex) => (
                <View key={stepIndex} style={styles.stepRow}>
                  <View style={styles.stepIndex}>
                    <Text style={styles.stepIndexText}>{stepIndex + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>

        {/* 推荐影视剧 */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="film-outline" size={17} color={Colors.primary} />
            <Text style={styles.cardTitle}>推荐影视剧</Text>
          </View>
          <Text style={styles.hint}>在 B 站和爱奇艺搜索观看</Text>
          <View style={styles.chipWrap}>
            {RECOMMENDED_DRAMAS.map((name) => {
              const active = chosen.includes(name);
              return (
                <TouchableOpacity
                  key={name}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => toggleDrama(name)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.footnote}>点选感兴趣的剧集，下次进来仍会保留</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    gap: 12,
    backgroundColor: Colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  /** 未登录：描边小按钮，避免与页面内容抢视觉 */
  loginBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.card,
  },
  loginBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  /** 已登录：显示昵称的小标签 */
  userChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: 140,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
  },
  userChipText: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
    gap: 12,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  paragraph: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 21,
    color: Colors.textSecondary,
  },
  browserBlock: {
    paddingTop: 14,
  },
  browserBlockDivider: {
    marginTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.divider,
  },
  browserHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  browserName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  stepIndex: {
    width: 18,
    height: 18,
    borderRadius: 9,
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryLight,
  },
  stepIndexText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  hint: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.textMuted,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: Colors.divider,
  },
  chipActive: {
    backgroundColor: Colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  footnote: {
    marginTop: 10,
    fontSize: 11,
    color: Colors.textMuted,
  },
});
