import React, { useState } from 'react';
import {
  Shield,
  Users,
  UserPlus,
  LogOut,
  Crown,
  ShieldCheck,
  RotateCcw,
  LogIn,
} from 'lucide-react';
import { DUNBAR_TIERS, HOUSE_META } from '../data/inkboundCatalog';
import { useGameSession } from '../context/GameSessionContext';
import { HouseSymbol } from './HouseSymbol';
import { DunbarPodExplorer } from './DunbarPodExplorer';
import type { DunbarRing, ExplorerProfile, Friendship, Guild, GuildMember, HouseId } from '../types/game';

interface GuildsHubProps {
  viewMode?: 'producer' | 'player';
}

const DEMO_USER_UID = 'demo_guest_explorer';
const DEMO_USER_NAME = 'You (Demo)';

function createInitialDemoGuilds(): Guild[] {
  return [
    {
      id: 'demo_guild_sunstone',
      name: 'Sunstone Vanguard',
      house: 'solis',
      motto: 'First light breaks every seal before dusk.',
      leaderId: 'demo_leo',
      memberCount: 147,
      maxMembers: 150,
      innerCount: 5,
      sympathyCount: 15,
      affinityCount: 47,
      clanCount: 80,
      cluesSolved: 19,
      isPublic: true,
      createdAt: null,
      updatedAt: null,
    },
    {
      id: 'demo_guild_lantern',
      name: 'Lantern Keepers',
      house: 'lumen',
      motto: 'Share notes, crack ciphers, leave no explorer behind.',
      leaderId: 'demo_maya',
      memberCount: 42,
      maxMembers: 150,
      innerCount: 5,
      sympathyCount: 12,
      affinityCount: 25,
      clanCount: 0,
      cluesSolved: 14,
      isPublic: true,
      createdAt: null,
      updatedAt: null,
    },
    {
      id: 'demo_guild_mossbound',
      name: 'Mossbound Watch',
      house: 'verdant',
      motto: 'Steady roots keep all twenty-five vaults in view.',
      leaderId: 'demo_priya',
      memberCount: 18,
      maxMembers: 150,
      innerCount: 5,
      sympathyCount: 13,
      affinityCount: 0,
      clanCount: 0,
      cluesSolved: 9,
      isPublic: true,
      createdAt: null,
      updatedAt: null,
    },
  ];
}

function createInitialDemoExplorers(): ExplorerProfile[] {
  return [
    {
      uid: 'demo_maya',
      displayName: 'Maya S.',
      house: 'lumen',
      xp: 480,
      cluesFoundCount: 11,
      guildId: 'demo_guild_lantern',
      dunbarTier: 'inner',
      searchable: true,
      createdAt: null,
      updatedAt: null,
    },
    {
      uid: 'demo_leo',
      displayName: 'Leo K.',
      house: 'solis',
      xp: 620,
      cluesFoundCount: 15,
      guildId: 'demo_guild_sunstone',
      dunbarTier: 'inner',
      searchable: true,
      createdAt: null,
      updatedAt: null,
    },
    {
      uid: 'demo_samira',
      displayName: 'Samira R.',
      house: 'umbra',
      xp: 390,
      cluesFoundCount: 8,
      guildId: 'demo_guild_sunstone',
      dunbarTier: 'sympathy',
      searchable: true,
      createdAt: null,
      updatedAt: null,
    },
    {
      uid: 'demo_theo',
      displayName: 'Theo V.',
      house: 'crimson',
      xp: 340,
      cluesFoundCount: 7,
      guildId: 'demo_guild_lantern',
      dunbarTier: 'sympathy',
      searchable: true,
      createdAt: null,
      updatedAt: null,
    },
    {
      uid: 'demo_priya',
      displayName: 'Priya N.',
      house: 'verdant',
      xp: 510,
      cluesFoundCount: 12,
      guildId: 'demo_guild_mossbound',
      dunbarTier: 'inner',
      searchable: true,
      createdAt: null,
      updatedAt: null,
    },
    {
      uid: 'demo_owen',
      displayName: 'Owen B.',
      house: 'solis',
      xp: 270,
      cluesFoundCount: 5,
      guildId: '',
      dunbarTier: 'none',
      searchable: true,
      createdAt: null,
      updatedAt: null,
    },
  ];
}

const DEMO_ONLINE_UIDS = new Set(['demo_maya', 'demo_leo', 'demo_samira', 'demo_priya']);

function createInitialDemoMembers(guild: Guild): GuildMember[] {
  const sampleRoster: Array<Omit<GuildMember, 'joinedAt' | 'updatedAt'>> = [
    { uid: 'demo_leo', displayName: 'Leo K.', house: 'solis', role: 'officer', dunbarRing: 'inner' },
    { uid: 'demo_maya', displayName: 'Maya S.', house: 'lumen', role: 'member', dunbarRing: 'sympathy' },
    { uid: 'demo_samira', displayName: 'Samira R.', house: 'umbra', role: 'member', dunbarRing: 'affinity' },
    { uid: 'demo_theo', displayName: 'Theo V.', house: 'crimson', role: 'member', dunbarRing: 'clan' },
  ];

  const base: GuildMember[] = [
    {
      uid: DEMO_USER_UID,
      displayName: DEMO_USER_NAME,
      house: guild.house,
      role: guild.leaderId === DEMO_USER_UID ? 'leader' : 'member',
      dunbarRing: 'inner',
      joinedAt: null,
      updatedAt: null,
    },
  ];

  const peers =
    guild.leaderId === DEMO_USER_UID
      ? sampleRoster.slice(0, 3)
      : sampleRoster.map((m) =>
          m.uid === guild.leaderId ? { ...m, role: 'leader' as const } : m
        );

  return [...base, ...peers.map((p) => ({ ...p, joinedAt: null, updatedAt: null }))];
}

function tierFieldName(ring: DunbarRing): 'innerCount' | 'sympathyCount' | 'affinityCount' | 'clanCount' {
  if (ring === 'inner') return 'innerCount';
  if (ring === 'sympathy') return 'sympathyCount';
  if (ring === 'affinity') return 'affinityCount';
  return 'clanCount';
}

export const GuildsHub: React.FC<GuildsHubProps> = ({ viewMode = 'producer' }) => {
  const {
    user,
    profile,
    explorers,
    guilds,
    currentGuild,
    guildMembers,
    friendships,
    presence,
    createGuild,
    joinGuild,
    leaveGuild,
    assignMemberRing,
    sendFriendRequest,
    signInWithGoogle,
    notify,
  } = useGameSession();

  const isDemoMode = !user;
  const isProducerView = viewMode === 'producer';

  const [guildName, setGuildName] = useState('');
  const [guildHouse, setGuildHouse] = useState<HouseId>(profile?.house || 'solis');
  const [guildMotto, setGuildMotto] = useState('');

  // Signed-out interactive Demo Mode sandbox
  const [demoGuilds, setDemoGuilds] = useState<Guild[]>(createInitialDemoGuilds);
  const [demoCurrentGuildId, setDemoCurrentGuildId] = useState<string | null>(null);
  const [demoMembers, setDemoMembers] = useState<GuildMember[]>([]);
  const [demoExplorers] = useState<ExplorerProfile[]>(createInitialDemoExplorers);
  const [demoFriendships, setDemoFriendships] = useState<Friendship[]>([
    {
      id: 'demo_fr_1',
      requesterId: 'demo_maya',
      requesterName: 'Maya S.',
      recipientId: DEMO_USER_UID,
      recipientName: DEMO_USER_NAME,
      participants: ['demo_maya', DEMO_USER_UID],
      status: 'accepted',
      createdAt: null,
      updatedAt: null,
    },
  ]);

  const activeUserUid = isDemoMode ? DEMO_USER_UID : user.uid;
  const activeGuilds = isDemoMode ? demoGuilds : guilds;
  const activeCurrentGuild = isDemoMode
    ? demoGuilds.find((g) => g.id === demoCurrentGuildId) || null
    : currentGuild;
  const activeMembers = isDemoMode ? demoMembers : guildMembers;
  const activeExplorers = isDemoMode ? demoExplorers : explorers;
  const activeFriendships = isDemoMode ? demoFriendships : friendships;
  const onlineSet = isDemoMode ? DEMO_ONLINE_UIDS : new Set(presence.map((p) => p.uid));

  const resetDemo = () => {
    setDemoGuilds(createInitialDemoGuilds());
    setDemoCurrentGuildId(null);
    setDemoMembers([]);
    setDemoFriendships([
      {
        id: 'demo_fr_1',
        requesterId: 'demo_maya',
        requesterName: 'Maya S.',
        recipientId: DEMO_USER_UID,
        recipientName: DEMO_USER_NAME,
        participants: ['demo_maya', DEMO_USER_UID],
        status: 'accepted',
        createdAt: null,
        updatedAt: null,
      },
    ]);
    setGuildName('');
    setGuildMotto('');
    notify('Community Demo Mode reset with sample Archives and Explorers.');
  };

  const handleCreateGuild = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = guildName.trim();
    if (!trimmed) return;
    const mottoText = guildMotto.trim() || 'United across all 25 Vaults.';

    if (isDemoMode) {
      const created: Guild = {
        id: `demo_guild_${Date.now()}`,
        name: trimmed,
        house: guildHouse,
        motto: mottoText,
        leaderId: DEMO_USER_UID,
        memberCount: 4,
        maxMembers: 150,
        innerCount: 1,
        sympathyCount: 1,
        affinityCount: 1,
        clanCount: 1,
        cluesSolved: 1,
        isPublic: true,
        createdAt: null,
        updatedAt: null,
      };
      setDemoGuilds((prev) => [created, ...prev]);
      setDemoCurrentGuildId(created.id);
      setDemoMembers(createInitialDemoMembers(created));
      setGuildName('');
      setGuildMotto('');
      notify(
        isProducerView
          ? `Demo: Chartered "${trimmed}"! You are the leader—try reassigning Dunbar tiers below.`
          : `Demo: Chartered "${trimmed}"! You are the leader—try reassigning squad tiers below.`
      );
      return;
    }

    await createGuild(trimmed, guildHouse, mottoText);
    setGuildName('');
    setGuildMotto('');
  };

  const handleJoinGuild = async (g: Guild) => {
    if (isDemoMode) {
      if (g.memberCount >= 150) {
        notify(`"${g.name}" has reached the 150-member Archive cap.`);
        return;
      }
      const updated: Guild = {
        ...g,
        memberCount: g.memberCount + 1,
        innerCount: g.innerCount + 1,
      };
      setDemoGuilds((prev) => prev.map((item) => (item.id === g.id ? updated : item)));
      setDemoCurrentGuildId(g.id);
      setDemoMembers(createInitialDemoMembers(updated));
      notify(
        updated.memberCount >= 148
          ? `Demo: Joined "${g.name}" (${updated.memberCount}/150 — almost ready for a Charter Split!).`
          : `Demo: Joined "${g.name}" (${updated.memberCount}/150 members).`
      );
      return;
    }

    await joinGuild(g);
  };

  const handleLeaveGuild = async () => {
    if (isDemoMode) {
      if (!activeCurrentGuild) return;
      const leavingName = activeCurrentGuild.name;
      const leavingId = activeCurrentGuild.id;
      setDemoGuilds((prev) =>
        prev.map((item) =>
          item.id === leavingId
            ? {
                ...item,
                memberCount: Math.max(1, item.memberCount - 1),
                innerCount: Math.max(0, item.innerCount - 1),
              }
            : item
        )
      );
      setDemoCurrentGuildId(null);
      setDemoMembers([]);
      notify(`Demo: Left "${leavingName}".`);
      return;
    }

    await leaveGuild();
  };

  const handleAssignRing = async (memberUid: string, nextRing: DunbarRing) => {
    if (isDemoMode) {
      if (!activeCurrentGuild) return;
      const target = demoMembers.find((m) => m.uid === memberUid);
      if (!target || target.dunbarRing === nextRing) return;
      const prevKey = tierFieldName(target.dunbarRing);
      const nextKey = tierFieldName(nextRing);
      setDemoMembers((prev) =>
        prev.map((m) => (m.uid === memberUid ? { ...m, dunbarRing: nextRing } : m))
      );
      setDemoGuilds((prev) =>
        prev.map((g) =>
          g.id === activeCurrentGuild.id
            ? {
                ...g,
                [prevKey]: Math.max(0, g[prevKey] - 1),
                [nextKey]: g[nextKey] + 1,
              }
            : g
        )
      );
      notify(`Demo: Moved ${target.displayName} to ${tierTitleByKey(nextRing)}.`);
      return;
    }

    await assignMemberRing(memberUid, nextRing);
  };

  const handleAddFriend = async (ex: ExplorerProfile) => {
    if (isDemoMode) {
      if (demoFriendships.some((f) => f.participants.includes(ex.uid))) return;
      const req: Friendship = {
        id: `demo_fr_${Date.now()}`,
        requesterId: DEMO_USER_UID,
        requesterName: DEMO_USER_NAME,
        recipientId: ex.uid,
        recipientName: ex.displayName,
        participants: [DEMO_USER_UID, ex.uid],
        status: 'pending',
        createdAt: null,
        updatedAt: null,
      };
      setDemoFriendships((prev) => [req, ...prev]);
      notify(`Demo: Sent friend request to ${ex.displayName}.`);
      return;
    }

    await sendFriendRequest(ex);
  };

  const tierTitleByKey = (key: DunbarRing) =>
    DUNBAR_TIERS.find((t) => t.key === key)?.title ?? key;

  const activeTierCounts: Record<DunbarRing, number> | undefined = activeCurrentGuild
    ? {
        inner: activeCurrentGuild.innerCount,
        sympathy: activeCurrentGuild.sympathyCount,
        affinity: activeCurrentGuild.affinityCount,
        clan: activeCurrentGuild.clanCount,
      }
    : undefined;

  return (
    <section className="space-y-8">
      {/* Clearly Labeled Demo Mode Banner (when signed out) */}
      {isDemoMode && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
              DEMO MODE — Local Interactive Sandbox (Not Connected to Live Players)
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">
              Preview Community with sample House Archives (including one at{' '}
              <strong className="font-mono-nums">147 / 150</strong>{' '}
              {isProducerView ? 'near its Charter Split cap)' : 'nearly full)'} and mock Explorers. Try joining an
              Archive, founding your own to reassign {isProducerView ? 'Dunbar tiers' : 'squad tiers'}, or sending
              friend requests.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={resetDemo}
              className="px-3 py-2 rounded-lg bg-white hover:bg-amber-100/70 border border-amber-300 text-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-3.5 py-2 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In to Join Live
            </button>
          </div>
        </div>
      )}

      {/* Guild Hall Hero Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-gradient-to-br from-white via-amber-50/40 to-pink-50/50 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <div className="text-xs font-semibold text-emerald-800">
              {isProducerView
                ? 'Expedition Alliances · Five Signet Houses · 150-Explorer Cap'
                : 'Five Signet Houses · Team Up Across 25 Vaults'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 text-balance">
              {isProducerView ? 'Archive Hall & Nested Dunbar Pods' : 'Archive Hall & Guilds'}
            </h1>
            {isProducerView ? (
              <>
                <p className="text-sm text-stone-700 leading-relaxed">
                  Built for game producers and alliance founders: grow communities bottom-up through nested pods—
                  Quorum (5) → Chapter (15) → Circle (50) → Archive (150 cap before Charter Split).
                </p>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Players band together with their friends to form a Quorum—sharing clues, helping each other solve
                  puzzles, and meeting other Quorums to form a Chapter. Three to four Chapters coordinate as a Circle,
                  and three Circles charter a House Archive capped at 150 active explorers before splitting into a
                  sibling Archive with existing bonds intact.
                </p>
                <p className="text-xs text-stone-600 leading-relaxed">
                  When players join a Quorum, they agree to play as a team—meaning misbehavior may affect their entire
                  Quorum. Widespread issues can result in suspension from their Chapter, or even entire Circles being
                  expelled from the Archive.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm text-stone-700 leading-relaxed">
                  Team up with friends to crack co-op seals, swap spare Deck Cards, and grow from a 5-player Quorum
                  into a welcoming 150-explorer House Archive.
                </p>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Your Quorum shares wins and clues together, meets other Quorums to form a Chapter, and teams up with
                  neighboring Chapters inside a Circle. When an Archive reaches 150 explorers, it opens a sister Archive
                  so your squad stays close-knit.
                </p>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Every guild runs on friendly teamwork—look out for your Quorum, help newcomers crack their first
                  seal, and keep your Archive welcoming for all ages.
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-emerald-900/10 text-xs">
            <div>
              <span className="text-stone-500">Active Archives: </span>
              <span className="font-mono-nums font-bold text-stone-900">{activeGuilds.length}</span>
            </div>
            <div>
              <span className="text-stone-500">Explorers Online: </span>
              <span className="font-mono-nums font-bold text-emerald-700">{onlineSet.size}</span>
            </div>
            <div>
              <span className="text-stone-500">Your Status: </span>
              <span className="font-semibold text-[#B82867]">
                {activeCurrentGuild ? activeCurrentGuild.name : 'Unaligned'}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-stone-100">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_hmpilwhmpilwhmpi_1cc7ba08.jpeg"
            alt="Signet rings of all five Houses resting together in the sunlit Guild Hall"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Producer-Only Snapshot Row */}
      {isProducerView && (
        <div className="bg-white/95 border border-emerald-900/15 rounded-2xl px-6 py-4 shadow-xs">
          <div className="text-xs font-semibold text-stone-500 mb-3">
            Producer Snapshot · Community Scaling &amp; Trust Levers
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="space-y-0.5">
              <div className="text-lg font-mono-nums font-bold text-violet-900">150 Max</div>
              <div className="text-xs font-semibold text-stone-900">Hard Archive Cap</div>
              <p className="text-[11px] text-stone-600 leading-snug">
                Prevents mega-clan chat flooding and moderator burnout.
              </p>
            </div>
            <div className="space-y-0.5 sm:border-l sm:border-stone-200 sm:pl-5">
              <div className="text-lg font-mono-nums font-bold text-amber-800">5 Players</div>
              <div className="text-xs font-semibold text-stone-900">Accountability Quorum</div>
              <p className="text-[11px] text-stone-600 leading-snug">
                Peer-level trust unit where every teammate recognizes each other.
              </p>
            </div>
            <div className="space-y-0.5 lg:border-l lg:border-stone-200 lg:pl-5">
              <div className="text-lg font-bold text-emerald-800">Charter Split</div>
              <div className="text-xs font-semibold text-stone-900">Bond Preservation</div>
              <p className="text-[11px] text-stone-600 leading-snug">
                Full Archives open a sibling guild while keeping squads intact.
              </p>
            </div>
            <div className="space-y-0.5 sm:border-l sm:border-stone-200 sm:pl-5">
              <div className="text-lg font-bold text-sky-800">Pod-Level</div>
              <div className="text-xs font-semibold text-stone-900">Escalation Path</div>
              <p className="text-[11px] text-stone-600 leading-snug">
                Issues contain at Quorum, Chapter, or Circle level before Archive-wide action.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Nested Dunbar Pod Architecture / How Guilds Grow */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 shadow-md shadow-emerald-950/10">
        <DunbarPodExplorer
          viewMode={viewMode}
          tierCounts={activeTierCounts}
          totalMembers={activeCurrentGuild?.memberCount}
        />
      </div>

      {/* Active Guild Roster OR Found / Browse Guilds */}
      <div className="space-y-6">
        {activeCurrentGuild ? (
          <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-5 shadow-md shadow-emerald-950/10">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <div
                  className="text-xs font-semibold flex items-center gap-1.5"
                  style={{ color: HOUSE_META[activeCurrentGuild.house].accentHex }}
                >
                  <HouseSymbol house={activeCurrentGuild.house} className="w-4 h-4 shrink-0" />
                  <span>
                    {HOUSE_META[activeCurrentGuild.house].name} · {activeCurrentGuild.memberCount} / 150{' '}
                    {isProducerView ? 'Dunbar Cap' : 'Explorers'}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-stone-900 mt-0.5">
                  {activeCurrentGuild.name}{' '}
                  {isDemoMode && <span className="text-xs font-semibold text-amber-800">(Demo)</span>}
                </h3>
                <p className="text-sm text-stone-600 italic mt-1">“{activeCurrentGuild.motto}”</p>
                {activeCurrentGuild.memberCount >= 145 && (
                  <p className="text-xs text-violet-800 font-medium mt-1.5">
                    {isProducerView
                      ? `Approaching Charter Split ceiling (${150 - activeCurrentGuild.memberCount} slots left before spawning a sibling Archive).`
                      : `Almost full! ${150 - activeCurrentGuild.memberCount} spots left before a sister Archive opens.`}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleLeaveGuild}
                className="px-3.5 py-2 bg-pink-50 border border-pink-200 text-[#9D1D58] hover:bg-pink-100 text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Leave Archive
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-stone-700">
                {isProducerView ? 'Guild Roster & Dunbar Circle Assignments' : 'Archive Roster & Squad Tiers'}
              </div>
              {activeMembers.map((member) => {
                const isLeader = activeCurrentGuild.leaderId === activeUserUid;
                return (
                  <div
                    key={member.uid}
                    className="border border-stone-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      {member.role === 'leader' ? (
                        <Crown className="w-4 h-4 text-amber-600 shrink-0" />
                      ) : (
                        <HouseSymbol
                          house={member.house}
                          className="w-4 h-4 shrink-0"
                          color={HOUSE_META[member.house].accentHex}
                        />
                      )}
                      <div>
                        <div className="text-sm font-bold text-stone-900">{member.displayName}</div>
                        <div className="text-xs text-stone-500">
                          {HOUSE_META[member.house].name} · {member.role}
                        </div>
                      </div>
                    </div>

                    {isLeader && member.uid !== activeUserUid ? (
                      <select
                        value={member.dunbarRing}
                        onChange={(e) => handleAssignRing(member.uid, e.target.value as DunbarRing)}
                        className="px-2.5 py-1.5 text-xs font-semibold border border-stone-300 rounded-lg bg-white"
                      >
                        <option value="inner">Quorum (5)</option>
                        <option value="sympathy">Chapter (15)</option>
                        <option value="affinity">Circle (50)</option>
                        <option value="clan">Archive (150)</option>
                      </select>
                    ) : (
                      <span className="text-xs font-mono-nums font-semibold text-stone-700">
                        {tierTitleByKey(member.dunbarRing)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Found a New Guild */}
            <form
              onSubmit={handleCreateGuild}
              className="lg:col-span-5 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10"
            >
              <div>
                <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-600" />
                  {isProducerView ? 'Found New Dunbar Archive' : 'Start a New Archive'}
                </h3>
                {isDemoMode && (
                  <p className="text-xs text-stone-500 mt-0.5">
                    Creates a local Archive with you as leader so you can test tier assignments.
                  </p>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  maxLength={48}
                  value={guildName}
                  onChange={(e) => setGuildName(e.target.value)}
                  placeholder="Archive Name (e.g. Sunstone Vanguard)"
                  className="px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
                <select
                  value={guildHouse}
                  onChange={(e) => setGuildHouse(e.target.value as HouseId)}
                  className="px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  {(Object.keys(HOUSE_META) as HouseId[]).map((h) => (
                    <option key={h} value={h}>
                      {HOUSE_META[h].name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                maxLength={140}
                value={guildMotto}
                onChange={(e) => setGuildMotto(e.target.value)}
                placeholder="Archive Motto..."
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-lg shadow-xs cursor-pointer"
              >
                {isDemoMode ? 'Charter Demo Archive' : 'Charter 150-Member Archive'}
              </button>
            </form>

            {/* Public Guilds Directory */}
            <div className="lg:col-span-7 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
              <h3 className="text-lg font-bold text-stone-900">
                Join an Archive{' '}
                {isDemoMode && <span className="text-xs font-medium text-amber-800">· Demo Sample</span>}
              </h3>
              {activeGuilds.length === 0 ? (
                <p className="text-sm text-stone-600">
                  No public archives chartered yet. Be the first to start one on the left!
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeGuilds.map((g) => {
                    const nearCap = g.memberCount >= 145;
                    return (
                      <div
                        key={g.id}
                        className={`border rounded-xl p-4 flex flex-col justify-between gap-3 ${HOUSE_META[g.house].softBg} ${HOUSE_META[g.house].borderClass}`}
                      >
                        <div>
                          <div
                            className="text-xs font-semibold flex items-center gap-1.5"
                            style={{ color: HOUSE_META[g.house].accentHex }}
                          >
                            <HouseSymbol house={g.house} className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {HOUSE_META[g.house].name} · {g.memberCount}/150 Members
                            </span>
                          </div>
                          <div className="text-base font-bold text-stone-900 mt-0.5">{g.name}</div>
                          <p className="text-xs text-stone-700 mt-1 line-clamp-2">{g.motto}</p>
                          {nearCap && (
                            <p className="text-[11px] font-semibold text-violet-900 mt-1.5 font-mono-nums">
                              {150 - g.memberCount} slots left before{' '}
                              {isProducerView ? 'Charter Split' : 'Sister Archive'}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={g.memberCount >= 150}
                          onClick={() => handleJoinGuild(g)}
                          className="w-full py-2 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-40 text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          {g.memberCount >= 150 ? 'Archive Cap Reached (150)' : 'Join Archive'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Explorer Directory & Friends Discovery */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-600" />
              Explorer Directory{' '}
              {isDemoMode && <span className="text-xs font-medium text-amber-800">· Demo Sample</span>}
            </h3>
            <p className="text-xs text-stone-500">Find fellow Vault Hunters to add to your Friends List or trade with.</p>
          </div>
          <span className="text-xs font-mono-nums text-stone-600">{onlineSet.size} Online Now</span>
        </div>

        {activeExplorers.length === 0 ? (
          <p className="text-sm text-stone-500">Sign in to discover fellow online Explorers.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {activeExplorers
              .filter((e) => e.uid !== activeUserUid)
              .map((ex) => {
                const isOnline = onlineSet.has(ex.uid);
                const fr = activeFriendships.find((f) => f.participants.includes(ex.uid));
                return (
                  <div
                    key={ex.uid}
                    className="border border-stone-200 rounded-xl p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-stone-900 truncate">{ex.displayName}</span>
                        <span className="text-[11px] font-mono-nums text-stone-500 shrink-0">
                          {isOnline ? 'Online' : 'Away'}
                        </span>
                      </div>
                      <div
                        className="text-xs mt-0.5 flex items-center gap-1.5"
                        style={{ color: HOUSE_META[ex.house].accentHex }}
                      >
                        <HouseSymbol house={ex.house} className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {HOUSE_META[ex.house].name} · {ex.cluesFoundCount}/25 Clues
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={Boolean(fr)}
                      onClick={() => handleAddFriend(ex)}
                      className="w-full py-1.5 text-xs font-semibold rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white disabled:bg-emerald-50 disabled:text-emerald-800 disabled:border disabled:border-emerald-200 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {fr?.status === 'accepted'
                        ? 'Friends'
                        : fr?.status === 'pending'
                        ? 'Request Pending'
                        : 'Add Friend'}
                    </button>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </section>
  );
};
