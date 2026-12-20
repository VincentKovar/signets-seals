import React, { useState } from 'react';
import { Shield, Users, UserPlus, LogOut, Crown } from 'lucide-react';
import { DUNBAR_TIERS, HOUSE_META } from '../data/inkboundCatalog';
import { useGameSession } from '../context/GameSessionContext';
import { HouseSymbol } from './HouseSymbol';
import { DunbarPodExplorer } from './DunbarPodExplorer';
import type { DunbarRing, HouseId } from '../types/game';

export const GuildsHub: React.FC = () => {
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
  } = useGameSession();

  const [guildName, setGuildName] = useState('');
  const [guildHouse, setGuildHouse] = useState<HouseId>(profile?.house || 'solis');
  const [guildMotto, setGuildMotto] = useState('');

  const handleCreateGuild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guildName.trim()) return;
    await createGuild(guildName, guildHouse, guildMotto || 'United across all 25 Vaults.');
    setGuildName('');
    setGuildMotto('');
  };

  const onlineSet = new Set(presence.map((p) => p.uid));
  const tierTitleByKey = (key: DunbarRing) =>
    DUNBAR_TIERS.find((t) => t.key === key)?.title ?? key;
  const activeTierCounts: Record<DunbarRing, number> | undefined = currentGuild
    ? {
        inner: currentGuild.innerCount,
        sympathy: currentGuild.sympathyCount,
        affinity: currentGuild.affinityCount,
        clan: currentGuild.clanCount,
      }
    : undefined;

  return (
    <section className="space-y-8">
      {/* Guild Hall Hero Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-gradient-to-br from-white via-amber-50/40 to-pink-50/50 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <div className="text-xs font-semibold text-emerald-800">
              Expedition Alliances · Five Signet Houses · 150-Explorer Cap
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">
              Archive Hall &amp; Nested Dunbar Pods
            </h1>
            <p className="text-sm text-stone-700 leading-relaxed">
              Built for game producers and alliance founders: grow communities bottom-up through nested pods—
              Quorum (5) → Chapter (15) → Circle (50) → Archive (150 cap before Charter Split).
            </p>
            <p className="text-xs text-stone-600 leading-relaxed">
              Players band together with their friends to form a Quorum—sharing clues, helping each other solve
              puzzles, and meeting other Quorums to form a Chapter. Three to four Chapters coordinate as a Circle, and
              three Circles charter a House Archive capped at 150 active explorers before splitting into a sibling
              Archive with existing bonds intact.
            </p>
            <p className="text-xs text-stone-600 leading-relaxed">
              When players join a Quorum, they agree to play as a team—meaning misbehavior may affect their entire
              Quorum. Widespread issues can result in suspension from their Chapter, or even entire Circles being
              expelled from the Archive.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-emerald-900/10 text-xs">
            <div>
              <span className="text-stone-500">Active Guilds: </span>
              <span className="font-mono-nums font-bold text-stone-900">{guilds.length}</span>
            </div>
            <div>
              <span className="text-stone-500">Explorers Online: </span>
              <span className="font-mono-nums font-bold text-emerald-700">{onlineSet.size}</span>
            </div>
            <div>
              <span className="text-stone-500">Your Status: </span>
              <span className="font-semibold text-[#B82867]">
                {currentGuild ? currentGuild.name : 'Unaligned'}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-stone-100">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_hmpilwhmpilwhmpi_1cc7ba08.jpeg"
            alt="Signet rings of all five Houses resting together in the sunlit Guild Hall"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Interactive Nested Dunbar Pod Architecture */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 shadow-md shadow-emerald-950/10">
        <DunbarPodExplorer
          tierCounts={activeTierCounts}
          totalMembers={currentGuild?.memberCount}
        />
      </div>

      {/* Active Guild Roster OR Found / Browse Guilds */}
      <div className="space-y-6">
          {currentGuild ? (
            <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-5 shadow-md shadow-emerald-950/10">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-stone-200">
                <div>
                  <div className="text-xs font-semibold flex items-center gap-1.5" style={{ color: HOUSE_META[currentGuild.house].accentHex }}>
                    <HouseSymbol house={currentGuild.house} className="w-4 h-4 shrink-0" />
                    <span>{HOUSE_META[currentGuild.house].name} · {currentGuild.memberCount} / 150 Dunbar Cap</span>
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900 mt-0.5">{currentGuild.name}</h3>
                  <p className="text-sm text-stone-600 italic mt-1">“{currentGuild.motto}”</p>
                </div>

                <button
                  type="button"
                  onClick={leaveGuild}
                  className="px-3.5 py-2 bg-pink-50 border border-pink-200 text-[#9D1D58] hover:bg-pink-100 text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Leave Guild
                </button>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-stone-700">Guild Roster &amp; Dunbar Circle Assignments</div>
                {guildMembers.map((member) => {
                  const isLeader = currentGuild.leaderId === user?.uid;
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

                      {isLeader && member.uid !== user?.uid ? (
                        <select
                          value={member.dunbarRing}
                          onChange={(e) => assignMemberRing(member.uid, e.target.value as DunbarRing)}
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
                <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-600" />
                  Found New Dunbar Guild (Archive)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    maxLength={48}
                    value={guildName}
                    onChange={(e) => setGuildName(e.target.value)}
                    placeholder="Guild Name (e.g. Sunstone Vanguard)"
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
                  placeholder="Guild Motto..."
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-lg shadow-xs cursor-pointer"
                >
                  Charter 150-Member Guild
                </button>
              </form>

              {/* Public Guilds Directory */}
              <div className="lg:col-span-7 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
                <h3 className="text-lg font-bold text-stone-900">Join an Archive</h3>
                {guilds.length === 0 ? (
                  <p className="text-sm text-stone-600">
                    No public archives chartered yet. Be the first to found a Dunbar Archive above!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {guilds.map((g) => (
                      <div
                        key={g.id}
                        className={`border rounded-xl p-4 flex flex-col justify-between gap-3 ${HOUSE_META[g.house].softBg} ${HOUSE_META[g.house].borderClass}`}
                      >
                        <div>
                          <div className="text-xs font-semibold flex items-center gap-1.5" style={{ color: HOUSE_META[g.house].accentHex }}>
                            <HouseSymbol house={g.house} className="w-3.5 h-3.5 shrink-0" />
                            <span>{HOUSE_META[g.house].name} · {g.memberCount}/150 Members</span>
                          </div>
                          <div className="text-base font-bold text-stone-900 mt-0.5">{g.name}</div>
                          <p className="text-xs text-stone-700 mt-1 line-clamp-2">{g.motto}</p>
                        </div>
                        <button
                          type="button"
                          disabled={g.memberCount >= 150}
                          onClick={() => joinGuild(g)}
                          className="w-full py-2 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-40 text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          {g.memberCount >= 150 ? 'Dunbar Cap Reached (150)' : 'Join Guild'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
      </div>

      {/* Explorer Directory & Friends Discovery */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-600" />
              Explorer Directory
            </h3>
            <p className="text-xs text-stone-500">Find fellow Vault Hunters to add to your Friends List or trade with.</p>
          </div>
          <span className="text-xs font-mono-nums text-stone-600">{onlineSet.size} Online Now</span>
        </div>

        {explorers.length === 0 ? (
          <p className="text-sm text-stone-500">Sign in to discover fellow online Explorers.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {explorers
              .filter((e) => e.uid !== user?.uid)
              .map((ex) => {
                const isOnline = onlineSet.has(ex.uid);
                const fr = friendships.find((f) => f.participants.includes(ex.uid));
                return (
                  <div key={ex.uid} className="border border-stone-200 rounded-xl p-3.5 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-stone-900 truncate">{ex.displayName}</span>
                        <span className="text-[11px] font-mono-nums text-stone-500 shrink-0">
                          {isOnline ? 'Online' : 'Away'}
                        </span>
                      </div>
                      <div className="text-xs mt-0.5 flex items-center gap-1.5" style={{ color: HOUSE_META[ex.house].accentHex }}>
                        <HouseSymbol house={ex.house} className="w-3.5 h-3.5 shrink-0" />
                        <span>{HOUSE_META[ex.house].name} · {ex.cluesFoundCount}/25 Clues</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={Boolean(fr)}
                      onClick={() => sendFriendRequest(ex)}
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
