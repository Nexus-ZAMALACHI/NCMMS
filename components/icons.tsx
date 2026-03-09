
import React from 'react';

// Standardized Icon Component Definition
// Using consistent 24x24 viewBox and standard styling classes by default
const StandardIcon: React.FC<React.SVGProps<SVGSVGElement>> = ({ className = "w-6 h-6", ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className={className}
    {...props}
  >
    {props.children}
  </svg>
);

export const OdooIcon: React.FC<React.SVGProps<SVGSVGElement>> = ({ className = "w-8 h-8 text-purple-600", ...props }) => (
    <svg viewBox="0 0 148 148" className={className} {...props}>
        <path fill="currentColor" d="M122.3,64.8c0-5.3-0.8-10.5-2.3-15.5c-1.5-5-3.8-9.8-6.7-14.1c-2.9-4.3-6.5-8.1-10.7-11.2 c-4.2-3.1-9-5.5-14.3-7.2c-5.3-1.7-10.9-2.5-16.6-2.5c-5.7,0-11.3,0.9-16.7,2.6c-5.4,1.7-10.3,4.2-14.6,7.4 c-4.3,3.2-8,7-11.1,11.3c-3.1,4.3-5.5,9.2-7.1,14.5c-1.6,5.3-2.4,10.8-2.4,16.5c0,5.7,0.9,11.3,2.6,16.7 c1.7,5.4,4.2,10.3,7.4,14.6c3.2,4.3,7,8,11.3,11.1c4.3,3.1,9.2,5.5,14.5,7.1c5.3,1.6,10.8,2.4,16.5,2.4 c5.7,0,11.3-0.9,16.7-2.6c5.4-1.7,10.3-4.2,14.6-7.4c4.3-3.2,8-7,11.1-11.3c3.1-4.3,5.5-9.2,7.1-14.5 C121.5,75.4,122.3,70.1,122.3,64.8z M89.6,83.9c-2.5,2.4-5.2,4.5-8.3,6.4c-3,1.9-6.3,3.5-9.8,4.8c-3.5,1.3-7.1,2-10.9,2 c-4.9,0-9.6-1.1-13.9-3.4c-4.3-2.3-8-5.6-10.9-9.8c-2.9-4.2-4.9-9-5.9-14.2h28.7c0.1,0,0.2-0.1,0.2-0.2V25.3 c2.1-0.5,4.3-0.9,6.5-1.2c2.2-0.3,4.5-0.5,6.8-0.5c3.6,0,7.1,0.5,10.4,1.6c3.3,1.1,6.4,2.7,9.1,4.9c2.7,2.2,5,4.9,6.7,8.1 c1.7,3.2,2.7,6.8,2.7,10.6C92.1,75.1,91.3,79.8,89.6,83.9z"/>
    </svg>
);

export const UserCircleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
  </StandardIcon>
);

export const LockClosedIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
  </StandardIcon>
);

export const ArrowRightIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
  </StandardIcon>
);

export const MenuIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
  </StandardIcon>
);

export const ChevronLeftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </StandardIcon>
);

export const DevicePhoneMobileIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18h3m-3 0h3m-6.75-9h13.5" />
    </StandardIcon>
);

export const WrenchScrewdriverIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.664 1.208-.766M11.42 15.17l-4.655 4.655a2.652 2.652 0 01-3.75 0l-.707-.707a2.652 2.652 0 010-3.75l4.655-4.655M12 18.75l-4.386-4.386m0 0L11.25 7.5l2.25 2.25.007.007.25.25a.75.75 0 001.06 0l2.25-2.25a.75.75 0 000-1.06l-2.25-2.25a.75.75 0 00-1.06 0l-2.25 2.25L7.5 11.25m3.75 7.5l2.25-2.25" />
  </StandardIcon>
);

export const RocketLaunchIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.82m5.84-2.56a15.953 15.953 0 01-1.232 8.64m-5.408-1.232a15.953 15.953 0 01-8.64-5.408m12.32-8.64a15.953 15.953 0 015.408 8.64m-5.408-8.64L11.33 3.337a2.25 2.25 0 00-2.66 1.511l-3.223 8.214a2.25 2.25 0 002.122 2.872h4.227a2.25 2.25 0 002.122-2.872l-3.223-8.214a2.25 2.25 0 00-1.511-2.66z" />
    </StandardIcon>
);


export const MagnifyingGlassIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </StandardIcon>
);

export const PlusIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props} strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </StandardIcon>
);

export const UsersIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-4.663M12 3.375c-3.45 0-6.375 2.825-6.375 6.375s2.825 6.375 6.375 6.375 6.375-2.825 6.375-6.375S15.45 3.375 12 3.375z" />
    </StandardIcon>
);

export const CogIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 0015 0m-15 0a7.5 7.5 0 1115 0m-15 0H3m18 0h-1.5m-15 0a7.5 7.5 0 1115 0m-15 0H3m18 0h-1.5m-15 0a7.5 7.5 0 1115 0m-15 0H3m18 0h-1.5" />
    </StandardIcon>
);

export const SparklesIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props} fill="currentColor">
        <path fillRule="evenodd" d="M9.344 3.071a.75.75 0 011.312 0l1.765 3.582a.75.75 0 00.67.49h3.954a.75.75 0 01.53 1.28l-3.2 2.92a.75.75 0 00-.256.764l1.22 4.28a.75.75 0 01-1.14 1.054l-3.32-2.41a.75.75 0 00-.86 0l-3.32 2.41a.75.75 0 01-1.14-1.054l1.22-4.28a.75.75 0 00-.256-.764l-3.2-2.92a.75.75 0 01.53-1.28h3.954a.75.75 0 00.67-.49l1.765-3.582zM16.5 11.25a.75.75 0 010 1.5h-1.5a.75.75 0 010-1.5h1.5zM19.5 4.5a.75.75 0 010 1.5h-1.5a.75.75 0 010-1.5h1.5zM4.5 12.75a.75.75 0 011.5 0v1.5a.75.75 0 01-1.5 0v-1.5zM6 6.75A.75.75 0 017.5 6h1.5a.75.75 0 010 1.5H7.5A.75.75 0 016 6.75z" clipRule="evenodd" />
    </StandardIcon>
);

export const ChatBubbleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props} fill="currentColor">
        <path fillRule="evenodd" d="M4.804 21.644A6.707 6.707 0 006 21.75a6.721 6.721 0 003.583-1.029c.774.182 1.584.279 2.417.279 5.333 0 9.667-3.582 9.667-8s-4.334-8-9.667-8S2.333 7.582 2.333 12c0 1.719.54 3.328 1.467 4.676a6.68 6.68 0 01.666 1.107 12.213 12.213 0 01-1.12 3.655A.75.75 0 003.75 22.5c.343 0 .673-.114.946-.316a13.722 13.722 0 011.838-1.282 2.32 2.32 0 01.37-.258z" clipRule="evenodd" />
    </StandardIcon>
);

export const GlobeIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c1.355 0 2.707-.157 4.018-.452M12 21c-1.355 0-2.707-.157-4.018-.452M3.284 15.253A9.004 9.004 0 0112 3c2.992 0 5.68.848 7.716 2.253M3.284 15.253c-.786 2.473-1.036 5.09-1.036 7.747M20.716 15.253c.786 2.473 1.036 5.09 1.036 7.747M12 3v18M12 3c-1.355 0-2.707.157-4.018.452M12 3c1.355 0 2.707.157 4.018.452" />
    </StandardIcon>
);

export const ChevronDownIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </StandardIcon>
);

export const CalendarIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0h18" />
    </StandardIcon>
);

export const PencilIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
  </StandardIcon>
);

export const MicrophoneIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m12 0v-1.5a6 6 0 00-12 0v1.5m12 0v-1.5a6 6 0 00-12 0v1.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.25a3 3 0 100-6 3 3 0 000 6z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.25v3.75" />
    </StandardIcon>
);

export const PhotographIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
    </StandardIcon>
);

export const VideoCameraIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9A2.25 2.25 0 0013.5 5.25h-9A2.25 2.25 0 002.25 7.5v9A2.25 2.25 0 004.5 18.75z" />
    </StandardIcon>
);

export const CloudArrowUpIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l-3.75 3.75M12 9.75l3.75 3.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </StandardIcon>
);

export const CheckCircleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props} fill="currentColor">
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z" clipRule="evenodd" />
    </StandardIcon>
);

export const ArrowPathIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.181-3.183m-11.664 0l3.181-3.183a8.25 8.25 0 00-11.664 0l3.181 3.183" />
    </StandardIcon>
);

export const ArrowRightOnRectangleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
  </StandardIcon>
);

export const EyeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.432 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </StandardIcon>
);

export const HomeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h7.5" />
  </StandardIcon>
);

export const CubeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
  </StandardIcon>
);

export const ArchiveBoxIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4" />
  </StandardIcon>
);

export const ShoppingCartIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c.51 0 .962-.343 1.087-.835l1.823-6.836a.75.75 0 00-.73-1.002H5.117M7.5 14.25v-2.625A3.375 3.375 0 006.375 8.25c-1.125 0-2.25.6-2.25 1.5s1.125 1.5 2.25 1.5S7.5 12.375 7.5 11.625v2.625m0 0A3.375 3.375 0 0112 18c1.125 0 2.25-.6 2.25-1.5s-1.125-1.5-2.25-1.5S7.5 15.375 7.5 14.25z" />
  </StandardIcon>
);

export const DocumentTextIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </StandardIcon>
);

export const BuildingStorefrontIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.25m11.25 0H21m-9-7.5h7.5M13.5 13.5H3.375m10.125 0v7.5m0-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75v7.5m-4.5 0H3.375m0-7.5h7.5m-7.5 0H2.25m0 0A2.25 2.25 0 014.5 9H21a2.25 2.25 0 012.25 2.25v9A2.25 2.25 0 0121 22.5H4.5A2.25 2.25 0 012.25 20.25v-9m0-3.75A2.25 2.25 0 014.5 4.5h15A2.25 2.25 0 0121.75 6.75v3.75m0 0H2.25" />
  </StandardIcon>
);

export const ShieldCheckIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.286zm0 13.036h.008v.008h-.008v-.008z" />
  </StandardIcon>
);

export const BookOpenIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
  </StandardIcon>
);

export const ChartPieIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" />
  </StandardIcon>
);

export const ChartBarIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
  </StandardIcon>
);

export const DocumentDuplicateIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5 .124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
  </StandardIcon>
);

export const BanknotesIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
  </StandardIcon>
);

export const PaletteIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402a3.75 3.75 0 00-.625-6.25A3.75 3.75 0 006.75 12.5v2.25c0 .621.504 1.125 1.125 1.125h2.25Z" />
    </StandardIcon>
);

export const PuzzlePieceIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.354-.667.354-1.079 0-.625-.374-1.135-.836-1.353-.374-.176-.662-.52-.662-.914 0-.428-.29-.798-.647-1.008a5.25 5.25 0 016.735 6.735c-.21.357-.58.647-1.008.647.395 0-.738-.287-.914-.662-.218-.462-.728-.836-1.353-.836-.412 0-.789.133-1.079.354-.283.215-.604.401-.959.401Z M4.5 15.061c0 .355-.186.676-.401.959-.221.29-.354.667-.354-1.079 0-.625.374-1.135.836-1.353.374-.176.662-.52.662-.914 0-.428-.29-.798-.647-1.008a5.25 5.25 0 00-6.735 6.735c.21.357.58.647 1.008.647.395 0 .738-.287.914-.662.218.462.728.836 1.353.836.412 0 .789-.133 1.079-.354.283-.215.604-.401.959-.401Z" />
    </StandardIcon>
);

export const ShareIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5Z" />
    </StandardIcon>
);

export const DatabaseIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
    </StandardIcon>
);

export const BellAlertIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0M3.124 7.5A8.969 8.969 0 015.292 3m13.416 0a8.969 8.969 0 012.168 4.5" />
    </StandardIcon>
);

export const ClipboardListIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </StandardIcon>
);

export const ClockIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  </StandardIcon>
);

export const ExclamationTriangleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
  </StandardIcon>
);

export const ClipboardDocumentIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a2.25 2.25 0 01-2.25 2.25H13.5m0-2.25h.008v.008h-.008v-.008zm-3 2.25h.008v.008h-.008v-.008zM9 11.25v1.5A2.25 2.25 0 0011.25 15h1.5a2.25 2.25 0 002.25-2.25v-1.5m-3 0h3m-3 0H9m12-3.75h-3.375c-.621 0-1.125.504-1.125 1.125V11.25c0 .621.504 1.125 1.125 1.125H18c.621 0 1.125-.504 1.125-1.125V7.5c0-.621-.504-1.125-1.125-1.125z" />
  </StandardIcon>
);

export const CheckBadgeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props} fill="currentColor">
    <path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clipRule="evenodd" />
  </StandardIcon>
);


export const NoSymbolIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props} fill="currentColor">
    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clipRule="evenodd" />
  </StandardIcon>
);

export const KeyIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
    </StandardIcon>
);

export const CreditCardIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
    </StandardIcon>
);

export const ServerStackIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 21H3.75a2.25 2.25 0 01-2.25-2.25V6.75A2.25 2.25 0 013.75 4.5h16.5a2.25 2.25 0 012.25 2.25v12a2.25 2.25 0 01-2.25 2.25H17.25m-10.5-4.5h10.5m-10.5-4.5h10.5m-10.5-4.5h10.5M5.25 7.5h.008v.008H5.25V7.5z" />
    </StandardIcon>
);

export const AdjustmentsHorizontalIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
    </StandardIcon>
);

export const TrashIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </StandardIcon>
);

export const QuestionMarkCircleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
    </StandardIcon>
);

export const LightBulbIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-4.5 4.5 4.5 0 0 0-9 0 6.01 6.01 0 0 0 1.5 4.5m0 0v1.5m0 0h6v-1.5m-6 0H9.75" />
    </StandardIcon>
);

export const AcademicCapIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 0 0-.491 6.347A48.627 48.627 0 0 1 12 20.904a48.627 48.627 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.57 50.57 0 0 0-2.658-.813A59.905 59.905 0 0 1 12 3.493a59.902 59.902 0 0 1 10.499 5.221 69.17 69.17 0 0 1-2.192.881m-16.522 0 8.458 4.229 8.458-4.229M12 12.75a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0 0a4.5 4.5 0 0 1 0 9 4.5 4.5 0 0 1 0-9Z" />
    </StandardIcon>
);

export const TruckIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <StandardIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.125-.504 1.125-1.125V14.25m-17.25 4.5v-1.875a3.375 3.375 0 013.375-3.375h9.75a3.375 3.375 0 013.375 3.375v1.875M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75" />
    </StandardIcon>
);

export const ClipboardDocumentCheckIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.125 2.25h-4.5c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125v-9M10.125 2.25h.375a9 9 0 019 9v.375M10.125 2.25L15 7.125M15 7.125h5.25v-4.5m-5.25 4.5v-4.5m0 4.5H9.75m-4.875-4.125l1.54 1.54L9.75 3.375" />
  </StandardIcon>
);

export const RectangleStackIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L12 7.5l5.571 2.25M8.25 12l4.179 2.25m0 0L17.25 12M12 14.25l-4.179-2.25m11.142 0l-5.571 3-5.571-3.001" />
  </StandardIcon>
);

export const UserGroupIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m-7.512 2.72a3 3 0 01-4.682-2.72 9.094 9.094 0 013.741.479m7.512 2.72a8.97 8.97 0 01-7.512 0m7.512 0a8.97 8.97 0 00-7.512 0M12 12.75a3 3 0 100-6 3 3 0 000 6z" />
  </StandardIcon>
);

export const LifebuoyIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <StandardIcon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.21 15.82a6 6 0 00-6.42 0M17.65 17.65l-1.06-1.06M6.35 17.65l1.06-1.06M12 21a9 9 0 100-18 9 9 0 000 18zm0 0v-3.375M12 3v3.375M8.18 8.18l-1.06-1.06M15.82 8.18l1.06-1.06" />
  </StandardIcon>
);
