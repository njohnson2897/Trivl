import {
  Model,
  DataTypes,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import sequelize from "../config/connection.ts";

class Score extends Model<InferAttributes<Score>, InferCreationAttributes<Score>> {
  declare id: CreationOptional<number>;
  declare quiz_score: number;
  declare quiz_difficulty: string; // the time limit for Blitz, otherwise the usual difficulty
  declare categories: CreationOptional<string[] | null>;
  declare is_niche: CreationOptional<boolean[] | null>;
  declare time_taken: number;
  declare quiz_mode: CreationOptional<"daily" | "blitz" | "category" | "survival" | "challenge">;
  declare category_name: CreationOptional<string | null>;
  declare date_taken: CreationOptional<Date>;
  declare user_id: number;
  declare challenge_id: CreationOptional<number | null>;
  declare opponent_id: CreationOptional<number | null>;
  declare opponent_username: CreationOptional<string | null>;
  declare won_challenge: CreationOptional<boolean | null>;
}

Score.init(
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    quiz_score: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0,
        // No max limit for survival mode which can have unlimited questions
      },
    },
    quiz_difficulty: {
      type: DataTypes.STRING, // Stores 'easy', 'medium', or 'hard'
      allowNull: false,
    },
    categories: {
      type: DataTypes.JSON, // Stores an array of categories (e.g., ['science', 'math'])
      allowNull: true,
    },
    is_niche: {
      type: DataTypes.JSON, // Stores an array of boolean values
      allowNull: true,
    },
    time_taken: {
      type: DataTypes.INTEGER, // Store duration in seconds
      allowNull: false,
    },
    quiz_mode: {
      type: DataTypes.STRING, // Stores 'daily', 'blitz', 'category', 'survival', or 'challenge'
      allowNull: false,
      defaultValue: "daily",
      validate: {
        isIn: [["daily", "blitz", "category", "survival", "challenge"]],
      },
    },
    category_name: {
      type: DataTypes.STRING, // Stores the category name for category quizzes (e.g., 'Music', 'Film & TV')
      allowNull: true,
    },
    date_taken: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    user_id: {
      type: DataTypes.INTEGER,
      references: {
        model: "user",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    challenge_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "challenge",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    opponent_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "user",
        key: "id",
      },
      onDelete: "SET NULL",
    },
    opponent_username: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    won_challenge: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
  },
  {
    sequelize,
    timestamps: false,
    freezeTableName: true,
    underscored: true,
    modelName: "score",
  }
);

export default Score;