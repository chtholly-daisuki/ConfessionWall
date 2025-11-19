import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  const fontSize = ref<number>(parseInt(localStorage.getItem('fontSize') || '16'))
  const themeColor = ref<string>(localStorage.getItem('themeColor') || '#6366f1')

  // 应用字体大小
  const applyFontSize = () => {
    document.documentElement.style.setProperty('--font-size', `${fontSize.value}px`)
  }

  // 应用主题色
  const applyThemeColor = () => {
    document.documentElement.style.setProperty('--primary-color', themeColor.value)
  }

  // 设置字体大小
  const setFontSize = (size: number) => {
    fontSize.value = size
    localStorage.setItem('fontSize', size.toString())
    applyFontSize()
  }

  // 设置主题色
  const setThemeColor = (color: string) => {
    themeColor.value = color
    localStorage.setItem('themeColor', color)
    applyThemeColor()
  }

  // 初始化主题
  const initTheme = () => {
    applyFontSize()
    applyThemeColor()
  }

  return {
    fontSize,
    themeColor,
    setFontSize,
    setThemeColor,
    initTheme
  }
})
