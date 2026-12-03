import { Component } from '@angular/core';

@Component({
  selector: 'app-avatar',
  host: { class: 'relative size-32 flex-none' },
  template: `
    <span
      class="grid size-full place-items-center rounded-full bg-gold-hover text-navy"
      role="img"
      aria-label="Photo de profil"
    >
      <svg
        class="size-[56%]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="9" r="3.6" />
        <path d="M5 20C5.6 15.8 8.4 14.2 12 14.2s6.4 1.6 7 5.8" />
      </svg>
    </span>
    <button
      class="absolute right-2 bottom-2 grid size-10 place-items-center rounded-full border-2 border-ctl bg-ocher text-navy hover:bg-gold-hover"
      type="button"
      aria-label="Changer la photo de profil"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4Z" />
        <circle cx="12" cy="13" r="3.6" />
      </svg>
    </button>
  `,
})
export class Avatar {}
