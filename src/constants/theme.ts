export type ThemeType = 'light' | 'dark';

export interface ThemeColors {
  bgPrimary: string;
  bgSecondary: string;
  bgCard: string;
  textPrimary: string;
  textSecondary: string;
  textBody: string;
  accent: string;
  accentHover: string;
  success: string;
  danger: string;
  border: string;
  shadow: string;
  badgeBg: string;
  toggleBg: string;
  toggleBorder: string;
  toggleIcon: string;
  navPlaceholder: string;
  navPlaceholderIcon: string;
  textOverDark: string;
}

export const lightTheme: ThemeColors = {
  bgPrimary: '#f5f5f0',
  bgSecondary: '#ffffff',
  bgCard: '#ffffff',
  textPrimary: '#1a1a1a',
  textSecondary: '#6b6b6b',
  textBody: '#4a4a4a',
  accent: '#1a1a1a',
  accentHover: '#333333',
  success: '#2d2d2d',
  danger: '#1a1a1a',
  border: '#e8e8d8',
  shadow: 'rgba(0, 0, 0, 0.06)',
  badgeBg: '#f0f0eb',
  toggleBg: '#ffffff',
  toggleBorder: '#e8e8d8',
  toggleIcon: '#1a1a1a',
  navPlaceholder: '#e8e8d8',
  navPlaceholderIcon: '#b8b8a8',
  textOverDark: '#ffffff',
};

export const darkTheme: ThemeColors = {
  bgPrimary: '#121212',
  bgSecondary: '#1a1a1a',
  bgCard: '#1a1a1a',
  textPrimary: '#f0f0f0',
  textSecondary: '#888888',
  textBody: '#aaaaaa',
  accent: '#f0f0f0',
  accentHover: '#cccccc',
  success: '#4a4a4a',
  danger: '#f0f0f0',
  border: '#2a2a2a',
  shadow: 'rgba(0, 0, 0, 0.3)',
  badgeBg: '#2a2a2a',
  toggleBg: '#1a1a1a',
  toggleBorder: '#2a2a2a',
  toggleIcon: '#ffffff',
  navPlaceholder: '#2a2a2a',
  navPlaceholderIcon: '#555555',
  textOverDark: '#ffffff',
};
