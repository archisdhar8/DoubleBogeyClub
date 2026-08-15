import { Comment, ReactionType, Round } from "../types";
import { supabase } from "../lib/supabase";

export const socialRepository = {
  async loadRounds(): Promise<Round[]> {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("rounds")
      .select("payload")
      .eq("shared_to_feed", true)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    const rounds = (data ?? []).map((row) => row.payload as Round).filter(Boolean);
    const ids = rounds.map((round) => round.id);
    if (!ids.length) return rounds;
    const [{ data: reactionRows }, { data: commentRows }, { data: currentUser }] = await Promise.all([
      supabase.from("reactions").select("id,round_id,user_id,type,hole_number").in("round_id", ids),
      supabase.from("comments").select("id,round_id,user_id,body,hole_number,created_at").in("round_id", ids).order("created_at", { ascending: true }),
      supabase.auth.getUser(),
    ]);
    return rounds.map((round) => {
      const roundReactions = (reactionRows ?? []).filter((row) => row.round_id === round.id && row.hole_number == null);
      const reactionTypes = [...new Set(roundReactions.map((row) => row.type))];
      const reactions = reactionTypes.map((type) => ({
        type: type as ReactionType,
        count: roundReactions.filter((row) => row.type === type).length,
        reacted: roundReactions.some((row) => row.type === type && row.user_id === currentUser.user?.id),
      }));
      const comments = (commentRows ?? []).filter((row) => row.round_id === round.id && row.hole_number == null).map((row) => ({
        id: row.id,
        user: { id: row.user_id, name: "Club member", initials: "CM", color: "#0B5D2A", ageBand: "Private" },
        text: row.body,
        createdAt: new Date(row.created_at).toLocaleDateString(),
      }));
      return {
        ...round,
        reactions: reactions.length ? reactions : round.reactions,
        comments: comments.length ? comments : round.comments,
        holes: round.holes.map((hole) => {
          const holeReactions = (reactionRows ?? []).filter((row) => row.round_id === round.id && row.hole_number === hole.hole);
          const types = [...new Set(holeReactions.map((row) => row.type))];
          return {
            ...hole,
            reactions: types.map((type) => ({ type: type as ReactionType, count: holeReactions.filter((row) => row.type === type).length, reacted: holeReactions.some((row) => row.type === type && row.user_id === currentUser.user?.id) })),
          };
        }),
      };
    });
  },

  subscribeToFeed(onChange: () => void) {
    if (!supabase) return () => undefined;
    const client = supabase;
    const channel = client
      .channel("dbc-social-feed")
      .on("postgres_changes", { event: "*", schema: "public", table: "rounds" }, onChange)
      .on("postgres_changes", { event: "*", schema: "public", table: "reactions" }, onChange)
      .on("postgres_changes", { event: "*", schema: "public", table: "comments" }, onChange)
      .subscribe();
    return () => { client.removeChannel(channel).catch(() => undefined); };
  },

  async upsertRound(round: Round, sharedToFeed = true) {
    if (!supabase) return;
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;
    const { error } = await supabase.from("rounds").upsert({
      id: round.id,
      owner_id: user.user.id,
      course_provider_id: round.courseId,
      course_name: round.course,
      played_at: new Date().toISOString(),
      feedback_mode: round.feedbackMode,
      caption: round.caption,
      shared_to_feed: sharedToFeed,
      payload: round,
    });
    if (error) throw error;
  },

  async addReaction(roundId: string, type: ReactionType, active: boolean, hole?: number) {
    if (!supabase) return;
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;
    const key = `${roundId}:${user.user.id}:${type}:${hole ?? 0}`;
    if (active) {
      const { error } = await supabase.from("reactions").upsert({ id: key, round_id: roundId, user_id: user.user.id, type, hole_number: hole ?? null });
      if (error) throw error;
    } else {
      const { error } = await supabase.from("reactions").delete().eq("id", key).eq("user_id", user.user.id);
      if (error) throw error;
    }
  },

  async addComment(roundId: string, comment: Comment) {
    if (!supabase) return;
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;
    const { error } = await supabase.from("comments").insert({
      id: comment.id,
      round_id: roundId,
      user_id: user.user.id,
      body: comment.text,
      hole_number: comment.hole ?? null,
    });
    if (error) throw error;
  },
};
