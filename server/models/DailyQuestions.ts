import {
  Model,
  DataTypes,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import sequelize from "../config/connection.ts";
import type { TriviaQuestion } from "../utils/trivia.ts";

class DailyQuestions extends Model<
  InferAttributes<DailyQuestions>,
  InferCreationAttributes<DailyQuestions>
> {
  declare id: CreationOptional<number>;
  declare date: string; // YYYY-MM-DD
  declare questions: TriviaQuestion[];
  declare created_at: CreationOptional<Date>;
}

DailyQuestions.init(
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    date: {
      type: DataTypes.DATEONLY, // Stores just the date (YYYY-MM-DD)
      allowNull: false,
      unique: true,
    },
    questions: {
      type: DataTypes.JSON, // Array of 10 question objects
      allowNull: false,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    timestamps: false,
    freezeTableName: true,
    underscored: true,
    modelName: "daily_questions",
  }
);

export default DailyQuestions;