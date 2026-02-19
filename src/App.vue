<template>
  <div class="app-container">
    <div class="calculator" :class="{ 'magic-mode': isMagicMode }">
      <!-- 模式切换 Tab -->
      <div class="mode-tabs">
        <button
          class="tab-btn"
          :class="{ active: !isMagicMode }"
          @click="switchMode(false)"
        >
          标准
        </button>
        <button
          class="tab-btn magic-tab"
          :class="{ active: isMagicMode }"
          @click="switchMode(true)"
        >
          ✨ 魔法
        </button>
      </div>

      <!-- 显示屏 -->
      <div class="display">
        <!-- 魔法模式状态提示 -->
        <div v-if="isMagicMode" class="magic-status">
          <span v-if="magicInputLocked" class="magic-locked">🔮 魔法已激活</span>
          <span v-else-if="addCompletedCount === 1" class="magic-hint">✨ 第1次加法完成</span>
          <span v-else-if="addCompletedCount >= 2" class="magic-hint">✨ 第2次加法完成，魔法即将触发...</span>
          <span v-else class="magic-idle">✨ 魔法模式</span>
        </div>

        <!-- 历史表达式 -->
        <div class="expression">{{ expression }}</div>

        <!-- 主显示数值 -->
        <div class="display-value" :class="{ 'magic-value': magicInputLocked }">
          {{ displayValue }}
        </div>
      </div>

      <!-- 按键区域 -->
      <div class="keypad">
        <!-- 第一行 -->
        <div class="key-row">
          <button class="key func-key" @click="clear">{{ clearLabel }}</button>
          <button class="key func-key" @click="toggleSign">+/-</button>
          <button class="key func-key" @click="percentage">%</button>
          <button
            class="key op-key"
            :class="{ active: currentOperator === '÷' && waitingForOperand }"
            @click="inputOperator('÷')"
          >÷</button>
        </div>

        <!-- 第二行 -->
        <div class="key-row">
          <button class="key num-key" @click="inputDigit(7)">7</button>
          <button class="key num-key" @click="inputDigit(8)">8</button>
          <button class="key num-key" @click="inputDigit(9)">9</button>
          <button
            class="key op-key"
            :class="{ active: currentOperator === '×' && waitingForOperand }"
            @click="inputOperator('×')"
          >×</button>
        </div>

        <!-- 第三行 -->
        <div class="key-row">
          <button class="key num-key" @click="inputDigit(4)">4</button>
          <button class="key num-key" @click="inputDigit(5)">5</button>
          <button class="key num-key" @click="inputDigit(6)">6</button>
          <button
            class="key op-key"
            :class="{ active: currentOperator === '-' && waitingForOperand }"
            @click="inputOperator('-')"
          >−</button>
        </div>

        <!-- 第四行 -->
        <div class="key-row">
          <button class="key num-key" @click="inputDigit(1)">1</button>
          <button class="key num-key" @click="inputDigit(2)">2</button>
          <button class="key num-key" @click="inputDigit(3)">3</button>
          <button
            class="key op-key"
            :class="{ active: currentOperator === '+' && waitingForOperand }"
            @click="inputOperator('+')"
          >+</button>
        </div>

        <!-- 第五行 -->
        <div class="key-row">
          <button class="key num-key zero-key" @click="inputDigit(0)">0</button>
          <button class="key num-key" @click="inputDecimal">.</button>
          <button class="key eq-key" @click="inputEquals">=</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useCalculator } from './composables/useCalculator.js'

const isMagicMode = ref(false)

const {
  displayValue,
  expression,
  currentOperator,
  waitingForOperand,
  magicInputLocked,
  addCompletedCount,
  clearLabel,
  inputDigit,
  inputDecimal,
  inputOperator,
  inputEquals,
  clear,
  toggleSign,
  percentage,
  reset,
} = useCalculator(isMagicMode)

function switchMode(magic) {
  isMagicMode.value = magic
  reset()
}
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background-color: #000;
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

.calculator {
  width: 100%;
  max-width: 430px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #000;
  padding: 0;
  position: relative;
}

/* 模式切换 Tab */
.mode-tabs {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 52px 20px 12px;
  background-color: #000;
}

.tab-btn {
  flex: 1;
  max-width: 160px;
  padding: 8px 16px;
  border-radius: 20px;
  border: 1.5px solid #444;
  background: transparent;
  color: #888;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  letter-spacing: 0.3px;
}

.tab-btn.active {
  background: #333;
  color: #fff;
  border-color: #555;
}

.tab-btn.magic-tab.active {
  background: linear-gradient(135deg, #2d1b69, #4a1a8a);
  border-color: #8b5cf6;
  color: #e9d5ff;
  box-shadow: 0 0 12px rgba(139, 92, 246, 0.4);
}

/* 显示屏 */
.display {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-end;
  padding: 0 24px 16px;
  min-height: 180px;
}

.magic-status {
  font-size: 13px;
  margin-bottom: 8px;
  height: 20px;
}

.magic-idle {
  color: #8b5cf6;
  opacity: 0.7;
}

.magic-hint {
  color: #a78bfa;
  animation: pulse 1.5s ease-in-out infinite;
}

.magic-locked {
  color: #f59e0b;
  font-weight: 600;
  animation: glow 1s ease-in-out infinite alternate;
}

@keyframes pulse {
  0%, 100% { opacity: 0.7; }
  50% { opacity: 1; }
}

@keyframes glow {
  from { text-shadow: 0 0 4px rgba(245, 158, 11, 0.5); }
  to { text-shadow: 0 0 12px rgba(245, 158, 11, 0.9); }
}

.expression {
  font-size: 20px;
  color: #888;
  min-height: 28px;
  text-align: right;
  word-break: break-all;
  margin-bottom: 4px;
}

.display-value {
  font-size: 72px;
  font-weight: 300;
  color: #fff;
  text-align: right;
  line-height: 1;
  word-break: break-all;
  transition: color 0.3s ease;
}

/* 根据数字长度自动缩小字体 */
.display-value {
  font-size: clamp(36px, 15vw, 72px);
}

.display-value.magic-value {
  color: #f59e0b;
  text-shadow: 0 0 20px rgba(245, 158, 11, 0.6);
  animation: magic-appear 0.3s ease-out;
}

@keyframes magic-appear {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

/* 按键区域 */
.keypad {
  padding: 8px 12px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.key-row {
  display: flex;
  gap: 10px;
  justify-content: center;
}

/* 通用按键样式 */
.key {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: none;
  font-size: 32px;
  font-weight: 400;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: filter 0.1s ease, transform 0.05s ease;
  -webkit-tap-highlight-color: transparent;
  position: relative;
  overflow: hidden;
}

.key:active {
  filter: brightness(1.4);
  transform: scale(0.95);
}

/* 数字键 */
.num-key {
  background-color: #333333;
  color: #fff;
}

/* 功能键（AC/+/-/%） */
.func-key {
  background-color: #a5a5a5;
  color: #000;
  font-size: 28px;
}

/* 运算符键 */
.op-key {
  background-color: #ff9f0a;
  color: #fff;
}

.op-key.active {
  background-color: #fff;
  color: #ff9f0a;
}

/* 魔法模式下运算符键变色 */
.magic-mode .op-key {
  background-color: #7c3aed;
}

.magic-mode .op-key.active {
  background-color: #fff;
  color: #7c3aed;
}

/* 等号键 */
.eq-key {
  background-color: #ff9f0a;
  color: #fff;
  width: 80px;
}

.magic-mode .eq-key {
  background-color: #7c3aed;
}

/* 0 键（宽按钮） */
.zero-key {
  width: 170px;
  border-radius: 40px;
  justify-content: flex-start;
  padding-left: 30px;
}

/* 响应式：小屏幕适配 */
@media (max-height: 700px) {
  .key {
    width: 70px;
    height: 70px;
    font-size: 28px;
  }
  .zero-key {
    width: 150px;
  }
  .display-value {
    font-size: clamp(32px, 12vw, 60px);
  }
  .display {
    min-height: 140px;
  }
}

@media (max-height: 600px) {
  .key {
    width: 60px;
    height: 60px;
    font-size: 24px;
  }
  .zero-key {
    width: 130px;
  }
  .keypad {
    gap: 8px;
  }
  .key-row {
    gap: 8px;
  }
}

/* 大屏幕适配 */
@media (min-width: 430px) {
  .key {
    width: calc((100vw - 24px * 2 - 10px * 3) / 4);
    height: calc((100vw - 24px * 2 - 10px * 3) / 4);
    max-width: 90px;
    max-height: 90px;
  }
  .zero-key {
    width: calc((100vw - 24px * 2 - 10px * 3) / 4 * 2 + 10px);
    max-width: 190px;
  }
}
</style>
