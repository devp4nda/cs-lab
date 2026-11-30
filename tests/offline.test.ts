import {describe,it,expect} from 'vitest';
import {buildId,interpretVerification} from '../src/pwa';
describe('honest offline readiness',()=>{
 it('requires every expected resource and a matching build',()=>{expect(interpretVerification({build:buildId,total:8,missing:[]}).kind).toBe('ready');});
 it('reports interrupted or incomplete downloads',()=>{expect(interpretVerification({build:buildId,total:8,missing:['/assets/lesson.js']}).kind).toBe('missing');});
 it('does not confuse a different active worker with this page version',()=>{expect(interpretVerification({build:'old',total:8,missing:[]}).kind).toBe('different');});
 it('does not report readiness for failed or empty verification',()=>{expect(interpretVerification({build:buildId,total:0,missing:[]}).kind).toBe('error');expect(interpretVerification({build:buildId,total:8,missing:[],error:true}).kind).toBe('error');});
});
