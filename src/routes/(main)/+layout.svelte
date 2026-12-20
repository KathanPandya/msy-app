<script lang="ts">
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { authStore } from '$lib/stores/authStore';
	import { pageTitleOverride } from '$lib/stores/pageTitleStore';
	import { requireAdmin, requireAuth } from '$lib/utilities/authGuard';
	import dashboardApi from '$lib/endpoints/dashboardApi';
	import {
		ArrowDownRight,
		Bug,
		Check,
		ChevronDown,
		ChevronLeft,
		ChevronRight,
		ClipboardList,
		CreditCard,
		Download,
		FileText,
		Home,
		// Image,
		ScanLine,
		IndianRupee,
		LayoutDashboard,
		LogOut,
		Scale,
		ShieldCheck,
		UserPlus,
		Users
	} from '@lucide/svelte';

	let isSidebarOpen = $state(false);
	let isAuthorized = $state(false);
	let isDownloadingBackup = $state(false);

	$effect(() => {
		if (!$authStore.isLoading) {
			if (!$authStore.isAuthenticated) {
				goto('/admin');
			} else if ($authStore.authType === 'pin') {
				goto('/me');
			} else {
				isAuthorized = requireAuth();
			}
		}
	});

	function toggleSidebar() {
		isSidebarOpen = !isSidebarOpen;
	}

	// On mobile the open sidebar covers the page, so close it once a page is picked.
	// Below `md` (768px) matches the breakpoint where the sidebar becomes an overlay.
	function closeSidebarOnMobile() {
		if (window.matchMedia('(max-width: 767px)').matches) isSidebarOpen = false;
	}

	function handleLogout() {
		// Add your logout logic here
		authStore.logout();
	}

	async function handleDownloadBackup() {
		if (isDownloadingBackup) return;
		isDownloadingBackup = true;
		try {
			const { blob, filename } = await dashboardApi.downloadBackup();
			const url = URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			link.download = filename;
			document.body.appendChild(link);
			link.click();
			link.remove();
			URL.revokeObjectURL(url);
		} catch (error) {
			console.error('Failed to download backup:', error);
		} finally {
			isDownloadingBackup = false;
		}
	}

	let currentUser = $derived({
		name: $authStore.userAllInfo?.user?.username || 'Admin'
	});

	// Navigation: the sidebar shows one entry per group (linking to its first child).
	// Groups with several children get a switcher dropdown in the header title, so
	// sibling pages are reachable without reopening the sidebar (mainly for mobile).
	type NavChild = { href: string; icon: typeof Home; label: string };
	// hidden: left out of the sidebar, but the page still works and keeps its header title
	type NavGroup = { label: string; icon: typeof Home; children: NavChild[]; hidden?: boolean };

	const navGroups: NavGroup[] = [
		{
			label: 'Dashboard',
			icon: LayoutDashboard,
			children: [{ href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' }]
		},
		{
			label: 'Members',
			icon: Users,
			children: [
				{ href: '/members', icon: Users, label: 'Members' },
				// People who applied or started the scheme form (pending / approved / incomplete)
				{ href: '/applications', icon: UserPlus, label: 'Applications' },
				{ href: '/families', icon: Home, label: 'Families' },
				{ href: '/registration-terms', icon: FileText, label: 'Registration T&C' }
			]
		},
		{
			label: 'Events',
			icon: ClipboardList,
			children: [
				{ href: '/event-registrations', icon: ClipboardList, label: 'Event registrations' },
				{ href: '/event-checkin', icon: ScanLine, label: 'Event check-in' }
			]
		},
		{
			label: 'Finance',
			icon: IndianRupee,
			children: [
				{ href: '/payins', icon: IndianRupee, label: 'Payins' },
				{ href: '/payouts', icon: ArrowDownRight, label: 'Payouts' },
				// { href: '/payment-screenshots', icon: Image, label: 'Screenshots' },
				{ href: '/razorpay', icon: CreditCard, label: 'Razorpay' },
				{ href: '/outstanding-mismatch', icon: Scale, label: 'Outstanding Audit' }
			]
		},
		{
			label: 'Tickets',
			hidden: true,
			icon: Bug,
			children: [{ href: '/tickets', icon: Bug, label: 'Tickets' }]
		},
		{
			label: 'Admins',
			icon: ShieldCheck,
			children: [{ href: '/admins', icon: ShieldCheck, label: 'Admins' }]
		}
	];

	// Check if route is active
	function isActive(href: string): boolean {
		return page.url.pathname === href || page.url.pathname.startsWith(href + '/');
	}

	// The group and child for the current URL (sub-routes like /members/update/123 match too)
	const current = $derived.by(() => {
		for (const group of navGroups) {
			const child = group.children.find((c) => isActive(c.href));
			if (child) return { group, child };
		}
		return null;
	});

	const pageTitle = $derived($pageTitleOverride || current?.child.label || 'MSY Admin');

	// Show the switcher only on a group's own pages, not on detail pages with a custom title
	const switcherItems = $derived(
		!$pageTitleOverride && current && current.group.children.length > 1
			? current.group.children
			: null
	);

	let isSwitcherOpen = $state(false);

	// Close the switcher whenever the page changes
	$effect(() => {
		page.url.pathname;
		isSwitcherOpen = false;
	});

	// Sidebar groups the user has expanded; the current page's group opens automatically
	let expandedGroups = $state<string[]>([]);

	$effect(() => {
		const label = current?.group.label;
		// untrack: re-run only on navigation, so the user can still collapse the current group
		untrack(() => {
			if (label && !expandedGroups.includes(label)) expandedGroups = [...expandedGroups, label];
		});
	});

	function toggleGroup(label: string) {
		expandedGroups = expandedGroups.includes(label)
			? expandedGroups.filter((l) => l !== label)
			: [...expandedGroups, label];
	}

	let { children } = $props();
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (isSwitcherOpen = false)} />

{#if $authStore.isLoading}
	<div class="flex min-h-screen items-center justify-center bg-gray-50">
		<div class="text-center">
			<div
				class="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"
			></div>
			<p class="mt-4 text-gray-600">Checking permissions...</p>
		</div>
	</div>
{:else if isAuthorized}
	<div class="flex h-full w-full overflow-hidden bg-white">
		<!-- Mobile backdrop -->
		{#if isSidebarOpen}
			<button
				type="button"
				class="fixed inset-0 z-30 bg-black/40 md:hidden"
				aria-label="Close sidebar"
				onclick={toggleSidebar}
			></button>
		{/if}

		<!-- Sidebar -->
		<aside
			class={`
    fixed inset-y-0 left-0 z-40 w-44 transform transition-transform duration-300
    md:relative md:z-auto md:translate-x-0 md:transition-all
    ${isSidebarOpen ? 'translate-x-0 md:w-64' : '-translate-x-full md:w-12 md:translate-x-0 lg:w-16'}
    flex flex-col border-r border-gray-200 bg-white
  `}
		>
			<!-- Sidebar Header -->
			<div
				class="flex h-12 flex-shrink-0 items-center justify-between border-b border-gray-200 px-3"
			>
				<span
					class={`
        ${isSidebarOpen ? 'opacity-100' : 'w-0 opacity-0'}
        flex items-center gap-2 overflow-hidden text-lg font-semibold whitespace-nowrap text-gray-900 transition-opacity duration-300
      `}
				>
					{#if isSidebarOpen}
						<img
							src="/logos/02_Website_Logo/website-logo-symbol-512.webp"
							alt=""
							class="h-7 w-7 flex-shrink-0"
						/>
						MSY Admin
					{/if}
				</span>
				<button
					type="button"
					onclick={toggleSidebar}
					class="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					aria-label={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
				>
					{#if isSidebarOpen}
						<ChevronLeft size={18} />
					{:else}
						<ChevronRight size={18} />
					{/if}
				</button>
			</div>

			<!-- Sidebar Navigation -->
			<nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
				{#each navGroups.filter((g) => !g.hidden) as item}
					{@const active = current?.group === item}
					{@const hasChildren = item.children.length > 1}
					{@const expanded = expandedGroups.includes(item.label)}

					{#if isSidebarOpen && hasChildren}
						<!-- Group header: toggles its submodules -->
						<button
							type="button"
							onclick={() => toggleGroup(item.label)}
							class={`flex w-full items-center rounded-md px-3 py-2 text-sm font-medium transition-colors ${
								active ? 'text-blue-600' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
							}`}
							aria-expanded={expanded}
						>
							<item.icon size={20} class="shrink-0" />
							<span class="ml-3 flex-1 truncate text-left">{item.label}</span>
							<ChevronDown
								size={16}
								class={`shrink-0 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
							/>
						</button>

						{#if expanded}
							<div class="ml-5 space-y-0.5 border-l border-gray-200 pl-2">
								{#each item.children as child}
									{@const childActive = current?.child === child}
									<a
										href={child.href}
										onclick={closeSidebarOnMobile}
										class={`flex items-center rounded-md px-2 py-1.5 text-sm transition-colors ${
											childActive
												? 'bg-blue-50 font-medium text-blue-600'
												: 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
										}`}
										aria-current={childActive ? 'page' : undefined}
									>
										<span class="truncate">{child.label}</span>
									</a>
								{/each}
							</div>
						{/if}
					{:else}
						<!-- Single page, or icon-only sidebar: link to the group's first page -->
						<a
							href={item.children[0].href}
							title={isSidebarOpen ? undefined : item.label}
							onclick={closeSidebarOnMobile}
							class={`
          flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors
          ${
						active
							? 'bg-blue-50 text-blue-600'
							: 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
					}
          ${!isSidebarOpen ? 'justify-center' : ''}
        `}
							aria-current={active ? 'page' : undefined}
						>
							<item.icon size={20} class="shrink-0" />
							{#if isSidebarOpen}
								<span class="ml-3">{item.label}</span>
							{/if}
						</a>
					{/if}
				{/each}
			</nav>

			<!-- Sidebar Footer (Optional) -->
			<!-- <div class="border-t border-gray-200 p-4">
				<div class={`flex items-center ${!isSidebarOpen ? 'justify-center' : ''}`}>
					<div
						class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-medium text-white"
					>
						A
					</div>
					{#if isSidebarOpen}
						<div class="ml-3">
							<p class="text-sm font-medium text-gray-900">Admin</p>
							<p class="text-xs text-gray-500">admin@msy.com</p>
						</div>
					{/if}
				</div>
			</div> -->
		</aside>

		<!-- Main Section -->
		<div class="flex flex-1 flex-col overflow-hidden">
			<!-- Header (Fixed) -->
			<header
				class="flex h-12 flex-shrink-0 items-center justify-between border-b border-gray-200 bg-white px-3 shadow-sm"
			>
				<!-- Left: Page Title or Breadcrumb -->

				<div class="flex min-w-0 flex-1 items-center space-x-2">
					<button
						type="button"
						onclick={toggleSidebar}
						class="flex-shrink-0 rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none md:hidden"
						aria-label="Open sidebar"
					>
						<ChevronRight size={18} />
					</button>
					{#if switcherItems}
						<div class="relative min-w-0">
							<button
								type="button"
								onclick={() => (isSwitcherOpen = !isSwitcherOpen)}
								class="flex min-w-0 items-center gap-1 rounded-md px-1.5 py-1 hover:bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
								aria-haspopup="menu"
								aria-expanded={isSwitcherOpen}
							>
								<h1 class="truncate text-base font-semibold text-gray-900">{pageTitle}</h1>
								<ChevronDown
									size={16}
									class={`flex-shrink-0 text-gray-500 transition-transform ${isSwitcherOpen ? 'rotate-180' : ''}`}
								/>
							</button>

							{#if isSwitcherOpen}
								<!-- Invisible backdrop: tap anywhere outside to close -->
								<button
									type="button"
									class="fixed inset-0 z-40 cursor-default"
									aria-label="Close menu"
									tabindex="-1"
									onclick={() => (isSwitcherOpen = false)}
								></button>
								<div
									role="menu"
									class="absolute top-full left-0 z-50 mt-1 w-56 rounded-md border border-gray-200 bg-white py-1 shadow-lg"
								>
									<p class="px-3 pt-1 pb-1.5 text-xs font-medium tracking-wide text-gray-400 uppercase">
										{current?.group.label}
									</p>
									{#each switcherItems as child}
										{@const selected = current?.child === child}
										<a
											href={child.href}
											role="menuitem"
											class={`flex items-center gap-3 px-3 py-2.5 text-sm ${
												selected
													? 'bg-blue-50 font-medium text-blue-600'
													: 'text-gray-700 hover:bg-gray-100'
											}`}
											aria-current={selected ? 'page' : undefined}
										>
											<child.icon size={18} class="flex-shrink-0" />
											<span class="flex-1">{child.label}</span>
											{#if selected}<Check size={16} class="flex-shrink-0" />{/if}
										</a>
									{/each}
								</div>
							{/if}
						</div>
					{:else}
						<h1 class="truncate text-base font-semibold text-gray-900">
							{pageTitle}
						</h1>
					{/if}
				</div>

				<!-- Right: User Actions -->
				<div class="flex flex-shrink-0 items-center space-x-2">
					<!-- Download Backup -->
					<button
						type="button"
						onclick={handleDownloadBackup}
						disabled={isDownloadingBackup}
						class="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
						aria-label="Download backup"
						title="Download backup"
					>
						{#if isDownloadingBackup}
							<span
								class="inline-block h-[18px] w-[18px] animate-spin rounded-full border-2 border-solid border-blue-600 border-r-transparent"
							></span>
						{:else}
							<Download size={18} />
						{/if}
					</button>

					<!-- User Menu -->
					<a
						href="/account"
						class="flex items-center space-x-2 border-l border-gray-200 pl-2"
						title="Account"
					>
						<div
							class="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-medium text-white"
						>
							{currentUser.name.charAt(0).toUpperCase()}
						</div>
						<div class="hidden md:block">
							<p class="text-sm font-medium text-gray-900">{currentUser.name}</p>
						</div>
					</a>

					<!-- Logout Button -->
					<button
						type="button"
						onclick={handleLogout}
						class="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-red-600 focus:ring-2 focus:ring-red-500 focus:outline-none"
						aria-label="Logout"
						title="Logout"
					>
						<LogOut size={18} />
					</button>
				</div>
			</header>

			<!-- Content (Scrollable) -->
			<main class="flex-1 overflow-y-auto bg-gray-50">
				<div class="h-full overflow-y-auto p-2">
					<!-- Add this wrapper -->
					{@render children?.()}
				</div>
			</main>
		</div>
	</div>
{/if}

<style>
	/* Smooth transitions */
	aside {
		will-change: width;
	}
</style>
