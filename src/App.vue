<script setup>
import SiteHeader from './components/layout/SiteHeader.vue'
import SiteFooter from './components/layout/SiteFooter.vue'
import StickyContact from './components/layout/StickyContact.vue'
import PhoneShow from './components/show/PhoneShow.vue'
import CatalogSection from './components/catalog/CatalogSection.vue'
import HonestySection from './components/sections/HonestySection.vue'
import NewIphonesSection from './components/sections/NewIphonesSection.vue'
import HowToBuy from './components/sections/HowToBuy.vue'
import ShopLocation from './components/sections/ShopLocation.vue'
import PhoneDialog from './components/phone/PhoneDialog.vue'
</script>

<template>
  <SiteHeader />
  <main>
    <PhoneShow />
    <CatalogSection id="phones" />
    <HonestySection id="honest" />
    <NewIphonesSection id="new" />
    <HowToBuy />
    <ShopLocation id="shop" />
  </main>
  <SiteFooter />
  <StickyContact after="hero" />
  <PhoneDialog />
</template>
