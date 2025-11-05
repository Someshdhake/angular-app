import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../utils/database';

class Category extends Model {
  public id!: number;
  public name!: string;
  public uniqueID!: string;

  // Define any additional methods for category-related database operations here
}

Category.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    uniqueID: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: 'categories',
  }
);

export default Category;