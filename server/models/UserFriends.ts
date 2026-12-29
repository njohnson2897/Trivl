import {
  Model,
  DataTypes,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from "sequelize";
import sequelize from "../config/connection.ts";
import type User from "./User.ts";

class UserFriends extends Model<
  InferAttributes<UserFriends>,
  InferCreationAttributes<UserFriends>
> {
  declare id: CreationOptional<number>;
  declare userId: number; // who sent the request
  declare friendId: number; // who received it
  declare status: CreationOptional<"pending" | "accepted" | "blocked">;
  declare createdAt: CreationOptional<Date>;

  // Only loaded when a query asks for them with `include` (see models/index.ts)
  declare user?: NonAttribute<User>;
  declare friend?: NonAttribute<User>;
}

UserFriends.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "user", // References the User table
        key: "id",
      },
    },
    friendId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "user", // References the User table
        key: "id",
      },
    },
    status: {
      type: DataTypes.ENUM("pending", "accepted", "blocked"),
      defaultValue: "pending",
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    timestamps: false,
    freezeTableName: true,
    underscored: true,
    modelName: "user_friends",
  }
);

export default UserFriends;