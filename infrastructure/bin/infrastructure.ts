#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { RequestManagerStack } from '../lib/request-manager-stack';

const app = new cdk.App();

new RequestManagerStack(app, 'RequestManagerStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
  description: 'Serverless Request Manager - Fullstack AWS Challenge',
});

app.synth();

