import { Injectable } from '@nestjs/common';
import { myLib } from '@nx-bug-repro/my-lib';

@Injectable()
export class AppService {
  getData() {
    return { message: myLib() };
  }
}
