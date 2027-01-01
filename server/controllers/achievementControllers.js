import { Op } from "sequelize";
import { Achievement, User, Score, UserFriends } from "../models/index.ts";
import { timeCT } from "../utils/dates.ts";

// Every achievement. criteria.type picks the check in CRITERIA_CHECKS below.
const ACHIEVEMENTS = [
  {
    name: "Trivia Rookie",
    description: "Complete your first quiz",
    criteria: { type: "games_played", value: 1 },
    icon: "rookie",
  },
  {
    name: "High Scorer",
    description: "Score 8 or higher on a quiz",
    criteria: { type: "score", value: 8 },
    icon: "high-score",
  },
  {
    name: "Perfect Round",
    description: "Score 10/10 on a quiz",
    criteria: { type: "perfect_score", value: 1 },
    icon: "perfect",
  },
  {
    name: "Speed Demon",
    description: "Complete a quiz in under 30 seconds",
    criteria: { type: "time", value: 30 },
    icon: "speed",
  },
  {
    name: "Quiz Master",
    description: "Complete 10 quizzes",
    criteria: { type: "games_played", value: 10 },
    icon: "master",
  },
  {
    name: "Trivia Enthusiast",
    description: "Complete 25 quizzes",
    criteria: { type: "games_played", value: 25 },
    icon: "enthusiast",
  },
  {
    name: "Trivia Legend",
    description: "Complete 50 quizzes",
    criteria: { type: "games_played", value: 50 },
    icon: "legend",
  },
  {
    name: "Consistent Performer",
    description: "Maintain an average score of 8 or higher across 10 quizzes",
    criteria: { type: "average_score", value: 8 },
    icon: "consistent",
  },
  {
    name: "Perfect Streak",
    description: "Get 3 perfect scores in a row",
    criteria: { type: "perfect_streak", value: 3 },
    icon: "streak",
  },
  {
    name: "Quick Thinker",
    description: "Complete 5 quizzes in under 45 seconds each",
    criteria: { type: "quick_quizzes", value: 5 },
    icon: "quick",
  },
  {
    name: "Category Master",
    description: "Complete quizzes in 5 different categories",
    criteria: { type: "categories", value: 5 },
    icon: "category",
  },
  {
    name: "Night Owl",
    description: "Complete a quiz between 10 PM and 4 AM",
    criteria: { type: "night_quiz", value: 1 },
    icon: "night",
  },
  {
    name: "Early Bird",
    description: "Complete a quiz between 4 AM and 8 AM",
    criteria: { type: "morning_quiz", value: 1 },
    icon: "morning",
  },
  {
    name: "Weekend Warrior",
    description: "Complete 5 quizzes on weekends",
    criteria: { type: "weekend_quizzes", value: 5 },
    icon: "weekend",
  },
  {
    name: "Social Butterfly",
    description: "Add 5 friends to your friend list",
    criteria: { type: "friends", value: 5 },
    icon: "social",
  },
];

// Players are in Chicago; the server's own clock is UTC.
const hourOf = (score) => timeCT(score.date_taken).hour;
const isWeekend = (score) => ["Sat", "Sun"].includes(timeCT(score.date_taken).weekday);
// In Blitz and Survival the clock decides how long a quiz takes, so speed doesn't count there.
const untimed = (scores) => scores.filter((score) => !["blitz", "survival"].includes(score.quiz_mode));
const average = (scores) => scores.reduce((sum, score) => sum + score.quiz_score, 0) / scores.length;

// How each criteria type is judged. `scores` is newest first.
const CRITERIA_CHECKS = {
  games_played: ({ scores }, value) => scores.length >= value,
  score: ({ scores }, value) => scores.some((score) => score.quiz_score >= value),
  perfect_score: ({ scores }, value) =>
    scores.filter((score) => score.quiz_score === 10).length >= value,
  time: ({ scores }, value) => untimed(scores).some((score) => score.time_taken <= value),
  average_score: ({ scores }, value) =>
    scores.length >= 10 && average(scores.slice(0, 10)) >= value,
  perfect_streak: ({ scores }, value) =>
    scores.length >= value && scores.slice(0, value).every((score) => score.quiz_score === 10),
  quick_quizzes: ({ scores }, value) =>
    untimed(scores).filter((score) => score.time_taken <= 45).length >= value,
  categories: ({ scores }, value) =>
    new Set(
      scores.filter((score) => score.quiz_mode === "category").map((score) => score.category_name)
    ).size >= value,
  night_quiz: ({ scores }, value) =>
    scores.filter((score) => hourOf(score) >= 22 || hourOf(score) < 4).length >= value,
  morning_quiz: ({ scores }, value) =>
    scores.filter((score) => hourOf(score) >= 4 && hourOf(score) < 8).length >= value,
  weekend_quizzes: ({ scores }, value) => scores.filter(isWeekend).length >= value,
  friends: ({ friendCount }, value) => friendCount >= value,
};

// Get all achievements for a user
export const getUserAchievements = async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user exists
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get user's achieved achievements
    const userAchievements = await Achievement.findAll({
      where: { user_id: userId },
      order: [["date_achieved", "DESC"]],
    });

    // Map all possible achievements, marking unachieved ones
    const achievements = ACHIEVEMENTS.map((achievement) => {
      const userAchievement = userAchievements.find(
        (a) => a.name === achievement.name
      );
      return {
        ...achievement,
        id: userAchievement?.id || null,
        user_id: userAchievement?.user_id || null,
        date_achieved: userAchievement?.date_achieved || null,
        achieved: !!userAchievement,
      };
    });

    res.status(200).json(achievements);
  } catch (error) {
    console.error("Error fetching user achievements:", error);
    res.status(500).json({ error: "Error fetching user achievements" });
  }
};

// Award any achievements the user has newly earned (called after each saved score)
export const checkAchievements = async (userId) => {
  try {
    const [scores, friendCount, earned] = await Promise.all([
      Score.findAll({ where: { user_id: userId }, order: [["date_taken", "DESC"]] }),
      UserFriends.count({
        where: { status: "accepted", [Op.or]: [{ userId }, { friendId: userId }] },
      }),
      Achievement.findAll({ where: { user_id: userId }, attributes: ["name"] }),
    ]);
    const alreadyEarned = new Set(earned.map((achievement) => achievement.name));
    const stats = { scores, friendCount };

    const newlyEarned = ACHIEVEMENTS.filter(
      ({ name, criteria }) =>
        !alreadyEarned.has(name) && CRITERIA_CHECKS[criteria.type](stats, criteria.value)
    );
    await Achievement.bulkCreate(
      newlyEarned.map((achievement) => ({ ...achievement, user_id: userId, date_achieved: new Date() }))
    );
  } catch (error) {
    console.error("Error checking achievements:", error);
  }
};