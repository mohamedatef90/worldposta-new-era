import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faCheck, faCircleCheck, faCircleInfo, faNetworkWired, faServer, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { LoopVideoComponent } from '@/pages/cloudedge/loop-video/loop-video.component';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';

interface PricingPlan {
  readonly id: string; readonly badge?: string; readonly name: string; readonly size: string; readonly blurb: string;
  readonly monthly: string; readonly annual: string; readonly featured?: boolean; readonly features: readonly string[];
}

@Component({
  imports: [FaIconComponent, NgOptimizedImage, LoopVideoComponent, SiteHeaderComponent, SiteFooterComponent],
  templateUrl: './cloudedge-pricing.component.html',
  styleUrl: './cloudedge-pricing.component.css',
})
export class CloudEdgePricing {
  private readonly document = inject(DOCUMENT);
  protected readonly icons = { arrowRight: faArrowRight, check: faCheck, circleCheck: faCircleCheck, info: faCircleInfo, network: faNetworkWired, server: faServer, shield: faShieldHalved };
  protected scrollTo(id: string): void {
    const reduced = this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? true;
    this.document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  }
  protected readonly customRam = signal(8);
  protected readonly customCpu = signal(6);
  protected readonly customStorage = signal(80);
  protected readonly customObjectStorage = signal(0);
  protected readonly customTraffic = signal(3);
  protected readonly customGpu = signal(0);
  protected readonly customVram = signal(0);
  protected readonly customIps = signal(0);
  protected readonly customCortex = signal(0);
  protected readonly customFirewall = signal(false);
  protected readonly customVeeam = signal(0);
  protected readonly customBackup = signal(100);
  protected readonly customVpn = signal(0);
  protected setExtra(resource: 'vram' | 'ips' | 'cortex' | 'veeam' | 'backup' | 'vpn', event: Event): void {
    const input = event.target as HTMLInputElement;
    const raw = input.valueAsNumber;
    const value = resource === 'backup' ? Math.max(100, Math.round((Number.isFinite(raw) ? raw : 100) / 100) * 100) : Math.max(0, Math.floor(Number.isFinite(raw) ? raw : 0));
    input.value = String(value);
    switch (resource) {
      case 'vram': this.customVram.set(value); break;
      case 'ips': this.customIps.set(value); break;
      case 'cortex': this.customCortex.set(value); break;
      case 'veeam': this.customVeeam.set(value); break;
      case 'backup': this.customBackup.set(value); break;
      case 'vpn': this.customVpn.set(value); break;
    }
  }
  protected setFirewall(event: Event): void {
    this.customFirewall.set((event.target as HTMLInputElement).checked);
  }
  protected readonly customPrice = computed(() => this.customRam() * 8);
  protected updateResource(resource: 'ram' | 'cpu' | 'storage' | 'objectStorage' | 'traffic', event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(value)) return;
    switch (resource) {
      case 'ram': this.customRam.set(value); break;
      case 'cpu': this.customCpu.set(value); break;
      case 'storage': this.customStorage.set(value); break;
      case 'objectStorage': this.customObjectStorage.set(value); break;
      case 'traffic': this.customTraffic.set(value); break;
    }
  }
  protected readonly billing = signal<'monthly' | 'annual'>('annual');
  protected setBilling(period: 'monthly' | 'annual'): void { this.billing.set(period); }
  protected readonly pricingPlans: readonly PricingPlan[] = [
    { id: 'ce-8', name: 'CE-8', size: 'Small', blurb: '', monthly: '$64', annual: '$51',
      features: ['8 GB RAM', '6 vCPU Cores', '80 GB Flash Storage', '3 TB Traffic', 'Core Firewall', 'Free Support'] },
    { id: 'ce-16', name: 'CE-16', size: 'Medium', blurb: '', monthly: '$128', annual: '$102',
      features: ['16 GB RAM', '4 vCPU Cores', '100 GB Flash Storage', '4 TB Traffic', 'Standard Firewall', 'Ransomware Recovery', 'Free Support'] },
    { id: 'ce-32', name: 'CE-32', size: 'Large', badge: 'Most Popular', blurb: 'Perfect for small and medium teams', featured: true,
      monthly: '$256', annual: '$205',
      features: ['32 GB RAM', '6 vCPU Cores', '150 GB Flash NVMe Storage', '1 GB Internet', '6 TB Traffic', 'Ransomware Recovery (3 days)', 'Next Generation Firewall (By PaloAlto)', 'Free Support'] },
    { id: 'ce-128', name: 'CE-128', size: 'Enterprise', blurb: 'Ideal for growing businesses', monthly: '$1,024', annual: '$819',
      features: ['128 GB RAM', '6 vCPU Cores', '1 TB Flash NVMe Storage', '1 GB Internet', '12 TB Traffic', 'Ransomware Recovery (3 days)', 'Next Generation Firewall (By PaloAlto)', 'Cortex XDR Antivirus (By PaloAlto)', 'Free Support'] },
  ];
}















