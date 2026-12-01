import test from 'node:test';
import assert from 'node:assert/strict';
import { component } from '../helpers/client-component.mjs';
import { analytics, operations } from '../../lib/content.ts';
const tick=()=>new Promise(setImmediate);
async function setup(choice=null){
 const calls=[];
 const c=component('../../components/analytics/CookiePreferences.tsx','CookiePreferences',{
  moduleStubs:{'@/lib/content':{analytics,operations},'next/navigation':{usePathname:()=>'/kvkk'},'@/lib/analytics/config':{sectionIds:[],consentVersion:'v2'},'@/lib/analytics/tracker':{startLandingAnalytics:()=>()=>{}}},
  globals:{window:{addEventListener(){},removeEventListener(){}},document:{visibilityState:'visible',addEventListener(){},removeEventListener(){}}},
  fetch:async(url,init)=>{calls.push({url,body:init?.body?JSON.parse(init.body):null});return new Response(JSON.stringify({choice:init?.body?JSON.parse(init.body).choice:choice}));},
 });
 c.render();c.runEffects();await tick();
 const button=label=>c.nodes(c.render(),'button').find(b=>b.props.children===label||(label===analytics.consent.settings&&b.props.className==='cookie-settings'));
 return {c,calls,button};
}
test('first visitor can customize; analytics stays off until explicitly saved',async()=>{
 const {c,calls,button}=await setup();assert.ok(button('Özelleştir'));button('Özelleştir').props.onClick();
 const inputs=c.nodes(c.render(),'input');assert.equal(inputs.length,2);assert.equal(inputs[0].props.checked,true);assert.equal(inputs[0].props.disabled,true);assert.equal(inputs[1].props.checked,false);
 inputs[1].props.onChange({target:{checked:true}});assert.equal(calls.length,1);
 button('Tercihlerimi kaydet').props.onClick();await tick();assert.equal(calls[1].body.choice,'accepted');assert.equal(calls[1].body.version,'v2');assert.equal(c.nodes(c.render(),'section').length,0);
});
test('existing consent can be disabled through customization',async()=>{
 const {c,calls,button}=await setup('accepted');button(analytics.consent.settings).props.onClick();button('Özelleştir').props.onClick();
 const input=c.nodes(c.render(),'input')[1];assert.equal(input.props.checked,true);input.props.onChange({target:{checked:false}});
 button('Tercihlerimi kaydet').props.onClick();await tick();assert.equal(calls[1].body.choice,'denied');assert.equal(c.nodes(c.render(),'section').length,0);
});
test('returning from customization does not save changes or preselect analytics',async()=>{
 const {c,calls,button}=await setup();button('Özelleştir').props.onClick();c.nodes(c.render(),'input')[1].props.onChange({target:{checked:true}});
 button('Geri').props.onClick();assert.ok(button(analytics.consent.accept));assert.ok(button(analytics.consent.reject));assert.ok(button('Özelleştir'));assert.equal(calls.length,1);
 button('Özelleştir').props.onClick();assert.equal(c.nodes(c.render(),'input')[1].props.checked,false);assert.equal(button('Kapat'),undefined);
});
