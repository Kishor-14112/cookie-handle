import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import { AppService } from './app.service';
import type { Response } from 'express';

@Controller('auth')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('login')
  async login(@Body() loginDto: any, @Res({ passthrough: true }) res: Response) {
    const result: any = await this.appService.login(loginDto);
    if (!result.success) {
      return { message: result.message, status: result.status };
    }

    const { accessToken, refreshToken } = result.data;
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
      path: '/',
    });

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/auth/refresh', // only sent for refresh endpoint
    });

    // ✅ Return minimal response (no tokens in body)
    return {
      message: 'Login successful',
      status: 200,
    };
  }


}
