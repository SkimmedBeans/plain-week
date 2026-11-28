import { Link, usePage } from '@inertiajs/react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
    ChevronDown,
    CloudUpload,
    CreditCard,
    Info,
    Keyboard,
    LogIn,
    Monitor,
    Moon,
    RefreshCw,
    Sun,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { InstallAppMenuItem } from '@/components/install-app/install-app-menu-item';
import { SendFeedbackMenuItem } from '@/components/send-feedback';
import { ShortcutHint } from '@/components/planner/shortcut-hint';
import { shortcutsDialogStore } from '@/lib/planner/shortcuts-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { UserMenuContent } from '@/components/user-menu-content';
import { useAppearance } from '@/hooks/use-appearance';
import { useInitials } from '@/hooks/use-initials';
import { useVisibleSyncStatus } from '@/hooks/use-visible-sync-status';
import { landingStore } from '@/lib/landing';
import { db } from '@/lib/db/database';
import { syncEngine } from '@/lib/sync';
import type { SyncStatus } from '@/lib/sync';
import { t } from '@/lib/i18n';
import type { TextKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { User } from '@/types';
import { login, register } from '@/routes';
import { plans } from '@/routes/billing';

/** What the dot shows: the engine's status, or `paused` when the plan ended (SaaS). */
type DotStatus = SyncStatus | 'paused';

const STATUS_LABEL_KEYS = {
    idle: 'planner.syncIdle',
    syncing: 'planner.syncSyncing',
    offline: 'planner.syncOffline',
    error: 'planner.syncError',
    paused: 'planner.syncPaused',
} as const satisfies Record<DotStatus, TextKey>;

const DOT_COLORS: Record<DotStatus, string> = {
    idle: 'bg-sync-synced',
    syncing: 'bg-sync-syncing motion-safe:animate-sync-pulse',
    offline: 'bg-sync-offline',
    error: 'bg-sync-error',
    paused: 'bg-sync-paused',
};

/** Always-visible sync status at the avatar's top-end corner. */
function StatusDot({ status }: { status: DotStatus }) {
    return (
        <span
            aria-hidden
            data-sync-status={status}
            className={cn(
                'absolute -end-px -top-px size-3.5 rounded-full border-[2.5px] border-background',
                DOT_COLORS[status],
            )}
        />
    );
}

function WithTooltip({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
            <TooltipContent side="bottom">{label}</TooltipContent>
        </Tooltip>
    );
}

/** Opens the shortcuts dialog; the `?` hint only shows with a mouse. */
function ShortcutsMenuItem() {
    return (
        <DropdownMenuItem
            className="cursor-pointer whitespace-nowrap"
            onSelect={shortcutsDialogStore.open}
            data-test="keyboard-shortcuts"
        >
            <Keyboard className="me-2" />
            {t('planner.keyboardShortcuts')}
            <DropdownMenuShortcut>
                <ShortcutHint action="general.help" />
            </DropdownMenuShortcut>
        </DropdownMenuItem>
    );
}

function AppearanceMenuItems() {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <DropdownMenuRadioGroup
            aria-label={t('settings.nav.appearance')}
            value={appearance}
        >
            <DropdownMenuRadioItem
                value="light"
                onSelect={() => updateAppearance('light')}
            >
                <Sun />
                {t('settings.appearance.light')}
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem
                value="dark"
                onSelect={() => updateAppearance('dark')}
            >
                <Moon />
                {t('settings.appearance.dark')}
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem
                value="system"
                onSelect={() => updateAppearance('system')}
            >
                <Monitor />
                {t('settings.appearance.system')}
            </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
    );
}

function AccountVersion() {
    return (
        <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel
                className="text-xs font-normal text-muted-foreground"
                data-test="account-version"
            >
                {t('planner.accountVersion', { version: __APP_VERSION__ })}
            </DropdownMenuLabel>
        </>
    );
}

function UserAccountMenu({ user }: { user: User }) {
    const { account } = usePage().props;
    const engineStatus = useVisibleSyncStatus();
    const getInitials = useInitials();
    // SaaS mode: without a paid plan the engine does not run (the server answers 402).
    const status: DotStatus =
        account?.hasAccess === false ? 'paused' : engineStatus;
    const statusLabel = t(STATUS_LABEL_KEYS[status]);
    const hasSyncProblem = status === 'offline' || status === 'error';
    const waitingToSync = useLiveQuery(async () => {
        if (!hasSyncProblem) {
            return false;
        }
        const [tasksAndLabels, lists] = await Promise.all([
            db.outbox.count(),
            db.list_outbox.count(),
        ]);
        return tasksAndLabels + lists > 0;
    }, [hasSyncProblem]);

    return (
        <DropdownMenu>
            <WithTooltip label={statusLabel}>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="secondary"
                        size="icon-lg"
                        className="relative size-10 rounded-full"
                        aria-label={t('planner.accountMenu', {
                            status: statusLabel,
                        })}
                        data-test="account-button"
                    >
                        <Avatar className="size-10">
                            <AvatarImage src={user.avatar} alt={user.name} />
                            <AvatarFallback className="bg-secondary text-sm font-medium text-secondary-foreground">
                                {getInitials(user.name)}
                            </AvatarFallback>
                        </Avatar>
                        <StatusDot status={status} />
                    </Button>
                </DropdownMenuTrigger>
            </WithTooltip>
            <DropdownMenuContent className="min-w-56" align="end">
                {waitingToSync && (
                    <DropdownMenuLabel className="max-w-64 py-1.5 text-xs font-normal text-muted-foreground">
                        {t('planner.waitingToSync')}
                    </DropdownMenuLabel>
                )}
                {status === 'error' && (
                    <>
                        <DropdownMenuItem
                            className="cursor-pointer"
                            onSelect={() =>
                                void syncEngine.sync({ force: true })
                            }
                            data-test="retry-sync"
                        >
                            <RefreshCw className="me-2" />
                            {t('planner.retrySync')}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                    </>
                )}
                {status === 'paused' && (
                    <>
                        <DropdownMenuItem asChild>
                            <Link href={plans()} className="cursor-pointer">
                                <CreditCard className="me-2" />
                                {t('planner.choosePlan')}
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                    </>
                )}
                <UserMenuContent user={user} />
                <DropdownMenuSeparator />
                <AppearanceMenuItems />
                <DropdownMenuSeparator />
                <ShortcutsMenuItem />
                <AccountVersion />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

const guestSegment =
    'h-10 bg-foreground text-sm font-semibold text-background hover:bg-foreground/85';

/** Grey: nothing leaves this device yet. */
function GuestDot({ className }: { className?: string }) {
    return (
        <span
            aria-hidden
            data-sync-status="guest"
            className={cn('size-2.5 rounded-full bg-sync-paused', className)}
        />
    );
}

function GuestMenuItems({ withSignUp }: { withSignUp: boolean }) {
    const { saas, canRegister } = usePage().props;
    const saasEnabled = saas?.enabled ?? false;

    return (
        <>
            <DropdownMenuLabel className="max-w-64 px-2 py-1.5 text-xs font-normal text-muted-foreground">
                {t('planner.guestTooltip')}
            </DropdownMenuLabel>
            {withSignUp && canRegister && (
                <DropdownMenuItem asChild>
                    <Link href={register()} className="cursor-pointer">
                        <CloudUpload className="me-2" />
                        {t('planner.syncYourWeek')}
                    </Link>
                </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild>
                <Link href={login()} className="cursor-pointer">
                    <LogIn className="me-2" />
                    {t('planner.logIn')}
                </Link>
            </DropdownMenuItem>
            {saasEnabled && (
                <DropdownMenuItem
                    className="cursor-pointer"
                    onSelect={landingStore.reopen}
                    data-test="about-plain-week"
                >
                    <Info className="me-2" />
                    {t('planner.aboutPlainWeek')}
                </DropdownMenuItem>
            )}
            <SendFeedbackMenuItem />
            <InstallAppMenuItem />
            <DropdownMenuSeparator />
            <AppearanceMenuItems />
            <DropdownMenuSeparator />
            <ShortcutsMenuItem />
            <AccountVersion />
        </>
    );
}

/**
 * Guests: "Sync your week" (to sign-up, or to log in while sign-up is closed;
 * in SaaS mode the plan choice follows)
 * with a grey dot, joined to a small menu with Log in, in SaaS mode the
 * landing card again, Send feedback and Install mobile app. Phones have no
 * room for the pill next to the title: a round button with the dot opens the
 * same menu, sign-up first.
 */
function GuestSyncButton() {
    // With sign-up closed, syncing starts by logging in to an existing account.
    const { canRegister } = usePage().props;

    return (
        <>
            <div className="flex items-center max-sm:hidden">
                <WithTooltip label={t('planner.guestTooltip')}>
                    <Button
                        asChild
                        className={cn(
                            guestSegment,
                            'gap-2 rounded-s-full rounded-e-none ps-3 pe-4',
                        )}
                    >
                        <Link
                            href={canRegister ? register() : login()}
                            data-test="sync-your-week"
                        >
                            <GuestDot className="ring-2 ring-background/25" />
                            {t('planner.syncYourWeek')}
                        </Link>
                    </Button>
                </WithTooltip>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            className={cn(
                                guestSegment,
                                'w-8 rounded-s-none rounded-e-full border-s border-s-background/20 ps-1.5 pe-2',
                            )}
                            aria-label={t('planner.moreAccountOptions')}
                            data-test="account-button"
                        >
                            <ChevronDown className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="min-w-56" align="end">
                        <GuestMenuItems withSignUp={false} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        className={cn(
                            guestSegment,
                            'relative size-10 rounded-full sm:hidden',
                        )}
                        aria-label={t('planner.syncYourWeekHint', {
                            tooltip: t('planner.guestTooltip'),
                        })}
                        data-test="guest-menu-compact"
                    >
                        <CloudUpload className="size-5" />
                        <GuestDot className="absolute -end-px -top-px size-3.5 border-[2.5px] border-background" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="min-w-56" align="end">
                    <GuestMenuItems withSignUp />
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
}

/**
 * The account button of the planner header. Users get their menu with an
 * always-visible sync status dot; guests get "Sync your week".
 */
export function AccountButton() {
    const { auth } = usePage().props;

    return auth.user ? (
        <UserAccountMenu user={auth.user} />
    ) : (
        <GuestSyncButton />
    );
}
