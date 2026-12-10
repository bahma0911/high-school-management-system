import {Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn} from 'typeorm'
import { Role } from '../config/roles.enum.js';
import { IsEmail } from 'class-validator';
import { Sex } from '../config/sex.enum.js';
@Entity()
export class User {
  @PrimaryGeneratedColumn("uuid") 
  id: string;
  @Column()
  isActive : boolean
  @Column("varchar",{length: 50})
  firstName: string
  @Column("varchar",{length: 50})
  fathersName: string
  @Column("varchar",{length: 50})
  grandFathersname: string
  @Column({
    type: "enum",
    enum: Role,
    default: Role.STUDENT
  })
  role: Role
  @Column({
    type: "date",
    nullable: false
  })
  DOB: Date
  @Column({
    type: "enum",
    enum: Sex
  })
  sex: Sex
  @Column({nullable: false})
  phoneNumber : string
  @IsEmail()
  @Column({nullable: true})
  email: string
  @Column({
    type: "enum",
    enum: Location,
  })
  subcity: string
  @Column({
    type: "enum",
    enum: Location,
  })
  woreda: string
  @Column()
  // There is no DTO for fayda. Make sure to do this before you think it is ready to present to the teacher
  faydaNo: number
  @CreateDateColumn()
  createdAt: Date
  @UpdateDateColumn()
  lastUpdated: Date



}