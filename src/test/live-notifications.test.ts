import {it,expect} from 'vitest';
import {allowedPushEndpoint,liveSettingsSchema,liveDefault} from '@/lib/live-notifications';
it('permite somente serviços de push conhecidos, nunca endereços privados',()=>{
 expect(allowedPushEndpoint('https://fcm.googleapis.com/fcm/send/a')).toBe(true);
 expect(allowedPushEndpoint('https://127.0.0.1/private')).toBe(false);
 expect(allowedPushEndpoint('https://fcm.googleapis.com.evil.example/send')).toBe(false);
});
it('monitoramento começa desligado e transmissão manual exige vídeo válido',()=>{
 expect(liveDefault.enabled).toBe(false);
 expect(liveSettingsSchema.safeParse({...liveDefault,manual_url:'https://evil.example'}).success).toBe(false);
});