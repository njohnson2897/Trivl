import {
  Model,
  DataTypes,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import sequelize from "../config/connection.ts";
import type { TriviaQuestion } from "../utils/trivia.ts";
import type { QuizAnswer } from "./QuizSession.ts";

class Challenge extends Model<
  InferAttributes<Challenge>,
  InferCreationAttributes<Challenge>
> {
  declare id: CreationOptional<number>;
  declare challengerId: number;
  declare challengedId: number;
  declare questions: TriviaQuestion[];
  declare status: CreationOptional<"pending" | "in_progress" | "completed">;
  declare challengerScore: CreationOptional<number | null>;
  declare challengedScore: CreationOptional<number | null>;
  declare challengerTimeTaken: CreationOptional<number | null>;
  declare challengedTimeTaken: CreationOptional<number | null>;
  declare challengerAnswers: CreationOptional<QuizAnswer[] | null>;
  declare challengedAnswers: CreationOptional<QuizAnswer[] | null>;
  declare winnerId: CreationOptional<number | null>;
  declare createdAt: CreationOptional<Date>;
  declare completedAt: CreationOptional<Date | null>;
}

Challenge.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    challengerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "user",
        key: "id",
      },
    },
    challengedId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "user",
        key: "id",
      },
    },
    questions: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("pending", "in_progress", "completed"),
      defaultValue: "pending",
    },
    challengerScore: {
      type: DataTypes.INTEGER,
      defaultValue: null,
    },
    challengedScore: {
      type: DataTypes.INTEGER,
      defaultValue: null,
    },
    challengerTimeTaken: {
      type: DataTypes.INTEGER,
      defaultValue: null,
    },
    challengedTimeTaken: {
      type: DataTypes.INTEGER,
      defaultValue: null,
    },
    challengerAnswers: {
      type: DataTypes.JSON,
      defaultValue: null,
    },
    challengedAnswers: {
      type: DataTypes.JSON,
      defaultValue: null,
    },
    winnerId: {
      type: DataTypes.INTEGER,
      defaultValue: null,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    completedAt: {
      type: DataTypes.DATE,
      defaultValue: null,
    },
  },
  {
    sequelize,
    timestamps: false,
    freezeTableName: true,
    underscored: true,
    modelName: "challenge",
  }
);

export default Challenge;