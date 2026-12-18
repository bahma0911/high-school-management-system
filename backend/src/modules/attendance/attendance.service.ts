import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from './attendance.entity.js';

/**
 * Manages class attendance records and summaries (US-05).
 */
@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
  ) {}

  findByClassAndDate(classId: string, date: Date): Promise<Attendance[]> {
    return this.attendanceRepo.find({
      where: { classId, date },
      relations: { student: true },
    });
  }

  findByStudent(studentId: string): Promise<Attendance[]> {
    return this.attendanceRepo.find({
      where: { studentId },
      order: { date: 'DESC' },
    });
  }
}
