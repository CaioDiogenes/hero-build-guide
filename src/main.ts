import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { importToolsProgress } from './app/core/utils/import-tools-progress';

importToolsProgress();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
