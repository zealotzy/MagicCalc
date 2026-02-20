import { ref, computed } from 'vue'

export function useCalculator(isMagicMode) {
  // ===== 基础计算器状态 =====
  const displayValue = ref('0')       // 当前显示数值
  const expression = ref('')          // 历史表达式（上方小字）
  const prevOperand = ref(null)       // 上一个操作数（数字）
  const currentOperator = ref(null)   // 当前待执行的运算符
  const waitingForOperand = ref(false) // 是否等待输入新操作数
  const justCalculated = ref(false)   // 是否刚按了等号

  // ===== 魔法模式专用状态 =====
  // 加法完成次数（每次加法运算完成后+1）
  const addCompletedCount = ref(0)
  // 最近一次加法完成后的结果（用于计算魔法数值）
  const lastAddResult = ref(0)
  // 是否处于魔法锁定状态（第二次加法的加数输入阶段）
  const magicInputLocked = ref(false)
  // 魔法数值（第二次加法的加数，无论用户按什么都显示这个）
  const magicValue = ref(null)

  // ===== 工具函数 =====

  // 格式化显示数字
  function formatDisplay(num) {
    if (num === null || num === undefined) return '0'
    if (typeof num === 'string') return num
    if (!isFinite(num)) return 'Error'
    if (isNaN(num)) return 'Error'
    // 整数且不超过9位
    if (Number.isInteger(num) && Math.abs(num) < 1e9) {
      return String(num)
    }
    // 浮点数：最多9位有效数字
    if (!Number.isInteger(num)) {
      const fixed = parseFloat(num.toPrecision(9))
      return String(fixed)
    }
    // 大整数：科学计数法
    return num.toExponential(3)
  }

  // 获取当前时间数值（HHMMSS 格式整数，例如 12:22:00 → 122200）
  function getTimeNumber() {
    const now = new Date()
    const h = now.getHours()
    const m = now.getMinutes()
    const s = now.getSeconds()
    return h * 10000 + m * 100 + s
  }

  // 执行四则运算
  function calculate(a, op, b) {
    const numA = parseFloat(a)
    const numB = parseFloat(b)
    if (isNaN(numA) || isNaN(numB)) return 'Error'
    switch (op) {
      case '+': return numA + numB
      case '-': return numA - numB
      case '×': return numA * numB
      case '÷': return numB === 0 ? 'Error' : numA / numB
      default: return numB
    }
  }

  // ===== 魔法模式逻辑 =====

  // 记录一次加法完成（传入加法结果）
  function recordAddCompletion(result) {
    addCompletedCount.value++
    lastAddResult.value = result
  }

  // 检查并触发魔法锁定
  // 在用户按下第二次"+"时调用（第1次加法完成后）
  function tryActivateMagicLock() {
    if (addCompletedCount.value >= 1) {
      // 计算魔法数值：当前时间数 - 第1次加法的结果
      const timeNum = getTimeNumber()
      const magic = timeNum - lastAddResult.value
      magicValue.value = magic
      magicInputLocked.value = true
    }
  }

  // ===== 重置 =====
  function reset() {
    displayValue.value = '0'
    expression.value = ''
    prevOperand.value = null
    currentOperator.value = null
    waitingForOperand.value = false
    justCalculated.value = false
    addCompletedCount.value = 0
    lastAddResult.value = 0
    magicInputLocked.value = false
    magicValue.value = null
  }

  // ===== 按键处理 =====

  // 数字键
  function inputDigit(digit) {
    // 魔法锁定：无论按什么数字，都显示魔法数值
    if (magicInputLocked.value) {
      displayValue.value = formatDisplay(magicValue.value)
      // 解除"等待输入"状态，让后续 = 号能正确计算
      waitingForOperand.value = false
      return
    }

    if (waitingForOperand.value) {
      displayValue.value = String(digit)
      waitingForOperand.value = false
    } else {
      if (displayValue.value === '0') {
        displayValue.value = String(digit)
      } else {
        // 最多9位
        const clean = displayValue.value.replace('-', '').replace('.', '')
        if (clean.length >= 9) return
        displayValue.value = displayValue.value + String(digit)
      }
    }
    justCalculated.value = false
  }

  // 小数点
  function inputDecimal() {
    if (magicInputLocked.value) return

    if (waitingForOperand.value) {
      displayValue.value = '0.'
      waitingForOperand.value = false
      return
    }
    if (!displayValue.value.includes('.')) {
      displayValue.value = displayValue.value + '.'
    }
    justCalculated.value = false
  }

  // 运算符键
  function inputOperator(op) {
    // 魔法锁定时，运算符键也被忽略（除非是 = 号）
    if (magicInputLocked.value) return

    const currentValue = parseFloat(displayValue.value)

    if (prevOperand.value !== null && !waitingForOperand.value) {
      // 链式运算：先计算上一步
      const result = calculate(prevOperand.value, currentOperator.value, currentValue)
      const resultStr = formatDisplay(result)
      expression.value = `${prevOperand.value} ${currentOperator.value} ${currentValue} =`
      displayValue.value = resultStr
      prevOperand.value = typeof result === 'string' ? 0 : result

      // 魔法模式：如果刚完成的是加法，记录
      if (isMagicMode.value && currentOperator.value === '+') {
        recordAddCompletion(typeof result === 'string' ? 0 : result)
      } else if (isMagicMode.value && currentOperator.value !== '+') {
        // 非加法打断连续加法序列
        addCompletedCount.value = 0
        lastAddResult.value = 0
      }
    } else {
      prevOperand.value = currentValue
    }

    currentOperator.value = op
    waitingForOperand.value = true
    justCalculated.value = false
    expression.value = `${prevOperand.value} ${op}`

    // 魔法模式：按下 + 时检查是否触发魔法锁定
    if (isMagicMode.value) {
      if (op === '+') {
        tryActivateMagicLock()
      } else {
        // 按了非加法运算符，重置连续加法计数
        addCompletedCount.value = 0
        lastAddResult.value = 0
      }
    }
  }

  // 等号键
  function inputEquals() {
    if (prevOperand.value === null || currentOperator.value === null) return

    // 魔法锁定时，使用魔法数值作为当前操作数
    const currentValue = magicInputLocked.value
      ? magicValue.value
      : parseFloat(displayValue.value)

    const result = calculate(prevOperand.value, currentOperator.value, currentValue)
    const resultStr = formatDisplay(result)

    expression.value = `${prevOperand.value} ${currentOperator.value} ${currentValue} =`
    displayValue.value = resultStr

    // 魔法模式：记录加法完成
    if (isMagicMode.value && currentOperator.value === '+') {
      recordAddCompletion(typeof result === 'string' ? 0 : result)
    } else if (isMagicMode.value && currentOperator.value !== '+') {
      addCompletedCount.value = 0
      lastAddResult.value = 0
    }

    // 解锁魔法
    if (magicInputLocked.value) {
      magicInputLocked.value = false
      magicValue.value = null
    }

    prevOperand.value = null
    currentOperator.value = null
    waitingForOperand.value = false
    justCalculated.value = true
  }

  // 清除键（AC / C）
  function clear() {
    const isShowingInput = displayValue.value !== '0' && !waitingForOperand.value
    if (isShowingInput && !justCalculated.value) {
      // C：只清除当前输入
      displayValue.value = '0'
      if (magicInputLocked.value) {
        magicInputLocked.value = false
        magicValue.value = null
        waitingForOperand.value = true
      }
    } else {
      // AC：全部清除
      reset()
    }
  }

  // 正负号切换
  function toggleSign() {
    if (magicInputLocked.value) return
    const val = parseFloat(displayValue.value)
    if (!isNaN(val) && val !== 0) {
      displayValue.value = formatDisplay(-val)
    }
  }

  // 百分比
  function percentage() {
    if (magicInputLocked.value) return
    const val = parseFloat(displayValue.value)
    if (!isNaN(val)) {
      displayValue.value = formatDisplay(val / 100)
    }
  }

  // AC / C 标签
  const clearLabel = computed(() => {
    if (justCalculated.value) return 'AC'
    if (waitingForOperand.value) return 'AC'
    return displayValue.value !== '0' ? 'C' : 'AC'
  })

  return {
    // 状态
    displayValue,
    expression,
    currentOperator,
    waitingForOperand,
    magicInputLocked,
    addCompletedCount,
    clearLabel,
    // 方法
    inputDigit,
    inputDecimal,
    inputOperator,
    inputEquals,
    clear,
    toggleSign,
    percentage,
    reset,
  }
}
