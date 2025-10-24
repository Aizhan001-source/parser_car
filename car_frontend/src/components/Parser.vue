<template>
  <div class="car-parser">
    <div class="hero">
      <div class="hero-text">
        <div class="kicker">AutoArea</div>
        <h1>AutoArea</h1>
        <p class="lead-text">Твой авто-поисковик по карте</p>
        <div class="actions">
          <button class="primary" @click="scrollToDemo">Посмотреть машину</button>
          <button @click="openBuy">Записаться на тест-драйв</button>
        </div>
      </div>
      <div class="hero-car">
        <div class="car-card">
          <div
            class="car-stage"
            @mousemove="onMove"
            @mouseleave="onLeave"
            ref="stage"
          >
            <div class="car" :style="carStyle" ref="car">
              <img :src="selectedColor.src" :alt="`Car — ${selectedColor.name}`" draggable="false"/>
            </div>
          </div>

          <div class="config">
            <div class="option">
              <label>Цвет</label>
              <div class="swatches">
                <button
                  v-for="(c, i) in colors"
                  :key="c.name"
                  class="swatch"
                  :title="c.name"
                  :style="{ background: c.swatch }"
                  @click="selectColor(i)"
                  :aria-pressed="i === selectedIndex"
                ></button>
              </div>
            </div>

            <div class="option">
              <label>Колёса</label>
              <select @change="onWheel" :value="wheel">
                <option value="standard">Стандартные 19"</option>
                <option value="sport">Спортивные 21"</option>
                <option value="aero">Аэро 20"</option>
              </select>
            </div>
          </div>

          <div class="selection-info">
            Выбрано: <strong>{{ selectedColor.name }}</strong>, {{ wheelLabel }}
            <div class="rotate-buttons">
              <button @click="rotate(-1)">◀</button>
              <button @click="rotate(1)">▶</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "CarParser",
  data() {
    return {
      colors: [
        { name: "Aurora Red", swatch: "#c62828", src: "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?q=80&w=1600&auto=format&fit=crop" }
      ],
      selectedIndex: 0,
      wheel: "standard",
      rotation: 0,
      tilt: { x: 0, y: 0 }
    };
  },
  computed: {
    selectedColor() {
      return this.colors[this.selectedIndex];
    },
    wheelLabel() {
      return this.wheel === "standard" ? '19"' : this.wheel === "sport" ? '21"' : '20" aero';
    },
    carStyle() {
      return {
        transform: `rotateY(${this.rotation + this.tilt.y}deg) rotateX(${this.tilt.x}deg) translateZ(0)`,
        transition: "transform 0.45s cubic-bezier(.2,.9,.25,1)"
      };
    }
  },
  methods: {
    selectColor(i) {
      this.selectedIndex = i;
    },
    onWheel(e) {
      this.wheel = e.target.value;
    },
    rotate(dir) {
      this.rotation += dir * 15;
    },
    onMove(e) {
      const rect = this.$refs.stage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      this.tilt.x = dy * 6;
      this.tilt.y = dx * -10;
    },
    onLeave() {
      this.tilt.x = 0;
      this.tilt.y = 0;
    },
    scrollToDemo() {
      this.$refs.stage.scrollIntoView({ behavior: "smooth", block: "center" });
    },
    openBuy() {
      alert("Форма записи на тест-драйв — демо.");
    }
  }
};
</script>

<style scoped>
.car-parser { font-family: Inter, sans-serif; color: #0b1220; }
.hero { display: flex; flex-wrap: wrap; gap: 32px; margin-top: 32px; }
.hero-text { flex: 1 1 400px; }
.kicker { font-size: 12px; text-transform: uppercase; color: #6b7280; letter-spacing: 1px; }
h1 { font-size: 36px; margin: 8px 0 16px; }
.lead-text { font-size: 16px; color: #6b7280; margin-bottom: 20px; }
.actions { display: flex; gap: 12px; margin-bottom: 12px; }
.actions button { padding: 10px 14px; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; }
.actions .primary { background: #00a3ff; color: white; }
.hero-car { flex: 1 1 520px; }
.car-card { background: #f8fafc; border-radius: 20px; padding: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.06); }
.car-stage { width: 100%; height: 360px; display: flex; align-items: center; justify-content: center; perspective: 1200px; }
.car img { width: 100%; border-radius: 12px; user-select: none; pointer-events: none; }
.config { display: flex; justify-content: space-between; margin-top: 16px; gap: 16px; flex-wrap: wrap; }
.option label { font-size: 13px; color: #6b7280; margin-right: 8px; }
.swatches { display: flex; gap: 8px; }
.swatch { width: 36px; height: 36px; border-radius: 999px; border: 2px solid rgba(255,255,255,0.6); cursor: pointer; }
.selection-info { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; color: #6b7280; }
.rotate-buttons button { margin-left: 4px; }
@media (max-width: 1000px) { .hero { flex-direction: column; } .car-stage { height: 300px; } }
@media (max-width: 520px) { h1 { font-size: 28px; } .car-stage { height: 220px; } }
</style>
