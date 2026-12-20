<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { authStore } from '$lib/stores/authStore';
	import { page } from '$app/state';
	import { goto, afterNavigate } from '$app/navigation';
	import { t, withLang } from '$lib/i18n';
	import { isRegistrationHost } from '$lib/constants/event';
	import LoadingBar from '$lib/components/ui/LoadingBar.svelte';
	let { children } = $props();

	// The scrollable <main> below is part of this layout and never remounts
	// between pages — only its content changes — so without this, navigating
	// to a shorter page keeps the previous page's scroll position and can
	// land you partway down (or at the bottom) instead of the top.
	let mainEl: HTMLElement;
	afterNavigate(() => {
		const hash = window.location.hash;
		const target = hash && document.getElementById(hash.slice(1));
		if (target) {
			target.scrollIntoView({ block: 'start' });
			return;
		}
		mainEl?.scrollTo(0, 0);
	});

	onMount(() => {
		// Initialize auth on app start
		authStore.initialize();
	});

	// Redirect to login if not authenticated (except for public routes)
	$effect(() => {
		const publicRoutes = [
			'/',
			'/login',
			'/verify-email',
			'/forgot-password',
			'/reset-password',
			'/admin',
			'/admin/accept-invite',
			'/unauthorized',
			'/other-schemes',
			'/qna',
			'/about',
			'/terms',
			'/form',
			'/event-pass'
		];
		const lang = page.params.lang as 'guj' | undefined;
		const currentPath = page.url.pathname;
		// The /login route lives under the optional [[lang]] segment, so strip
		// it before comparing against publicRoutes (otherwise /guj/login never
		// matches '/login' and gets bounced straight back to it, losing the lang).
		const pathWithoutLang = lang ? currentPath.replace(new RegExp(`^/${lang}`), '') || '/' : currentPath;
		// Segment match, not prefix: /registration-terms etc. stay admin-only.
		const isPublic =
			publicRoutes.includes(pathWithoutLang) ||
			pathWithoutLang === '/register' ||
			pathWithoutLang.startsWith('/register/');

		// Same build as the main site, but this host serves only the event form and its pass.
		if (isRegistrationHost()) {
			if (pathWithoutLang !== '/form' && pathWithoutLang !== '/event-pass') {
				goto(withLang(lang, '/form'), { replaceState: true });
			}
			return;
		}

		if (!$authStore.isLoading && !$authStore.isAuthenticated) {
			if (!isPublic) {
				// Send browsers hitting /me to member login; everything else to admin
				// goto(currentPath.startsWith('/me') ? '/login' : '/admin');
				goto(withLang(lang, '/login'));
			}
		}

		// After PIN login, don't leave members on admin shell landing by default
		if (
			!$authStore.isLoading &&
			$authStore.isAuthenticated &&
			$authStore.authType === 'pin' &&
			pathWithoutLang === '/admin'
		) {
			goto(withLang(lang, '/me'));
		}
	});

	const appHeading = $derived.by(() => {
		const lang = page.params.lang as 'guj' | undefined;
		if (isRegistrationHost()) return t(lang, 'frTabTitle');
		const currentPath = page.url.pathname;
		const pathWithoutLang = lang
			? currentPath.replace(new RegExp(`^/${lang}`), '') || '/'
			: currentPath;

		const publicShellRoutes = ['/', '/login', '/verify-email', '/me', '/about', '/qna', '/terms', '/other-schemes', '/register', '/form', '/event-pass'];
		const isPublicShellRoute = publicShellRoutes.some(
			(route) => pathWithoutLang === route || pathWithoutLang.startsWith(`${route}/`)
		);

		return isPublicShellRoute ? 'MSY' : 'MSY Admin';
	});
</script>

<svelte:head>
	<title>{appHeading}</title>
</svelte:head>

<LoadingBar />


<!-- {#if $authStore.isLoading}
	<div class="flex min-h-screen items-center justify-center bg-gray-50">
		<div class="text-center">
			<div
				class="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"
			></div>
			<p class="mt-4 text-gray-600">Loading...</p>
		</div>
	</div>
{:else} -->
	<div class="bg-whit flex h-dvh flex-col overflow-hidden">
		<main bind:this={mainEl} class="min-h-0 flex-1 overflow-y-auto">
			{@render children?.()}
		</main>
	</div>
	<!-- <slot /> -->
<!-- {/if} -->
