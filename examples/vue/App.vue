<!--
  Vue example. The globe ships as a Web Component, so Vue can use it directly,
  no wrapper needed.

  1) npm install globepulse
  2) Tell Vue to treat <visitor-globe> as a custom element (vite.config or main):

       // vite.config.ts
       vue({ template: { compilerOptions: { isCustomElement: t => t === 'visitor-globe' } } })

  3) Import the element once (e.g. in main.ts):  import 'globepulse/web-component'
-->

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { demoVisitors, type GlobeVisitor } from 'globepulse';

const globeEl = ref<HTMLElement & { visitors: GlobeVisitor[] }>();
const visitors = ref<GlobeVisitor[]>(demoVisitors());

function push() {
  if (globeEl.value) globeEl.value.visitors = visitors.value;
}

onMounted(async () => {
  push();
  // swap demo data for your real feed
  try {
    const data = await fetch('/api/visitors').then((r) => (r.ok ? r.json() : []));
    if (Array.isArray(data) && data.length) visitors.value = data;
  } catch {
    /* keep demo data */
  }
});

watch(visitors, push);
</script>

<template>
  <section style="background:#05060a;color:#e8ecf5;text-align:center;padding:48px 0">
    <p style="text-transform:uppercase;letter-spacing:0.2em;font-size:12px;color:#54ce8d">
      Visitors worldwide
    </p>
    <visitor-globe ref="globeEl" height="600" recent-color="#54CE8D"></visitor-globe>
  </section>
</template>
