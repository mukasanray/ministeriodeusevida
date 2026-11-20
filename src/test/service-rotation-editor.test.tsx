import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {ServiceRotationEditor} from '@/components/service-rotation-editor';
import {initialServiceRotation} from '@/lib/service-rotation';
const state=vi.hoisted(()=>({access:vi.fn(),save:vi.fn(),getUser:vi.fn()}));
vi.mock('@tanstack/react-start',()=>({useServerFn:(fn:unknown)=>fn}));
vi.mock('@/lib/service-rotation.functions',()=>({getRotationEditorAccess:state.access,savePermanentRotation:state.save}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{auth:{getUser:state.getUser}}}));
const revision={id:'24f7e255-5223-436c-b606-c736399a9206',effective_at:'2026-11-18T03:00:00Z',config:initialServiceRotation};
const setup=()=>render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><ServiceRotationEditor revisions={[revision]}/></QueryClientProvider>);
beforeEach(()=>{vi.stubGlobal('ResizeObserver',class {observe(){} unobserve(){} disconnect(){}});state.getUser.mockResolvedValue({data:{user:{id:'account'}}});state.access.mockResolvedValue({allowed:true});state.save.mockResolvedValue({id:'new'});});
afterEach(()=>{cleanup();vi.clearAllMocks();vi.unstubAllGlobals();});
describe('Edição da programação',()=>{
 it('não permite edição a uma conta comum',async()=>{state.access.mockResolvedValue({allowed:false});setup();await waitFor(()=>expect(state.access).toHaveBeenCalled());expect(screen.queryByRole('button',{name:'EDITAR PROGRAMAÇÃO'})).toBeNull();expect(state.save).not.toHaveBeenCalled();});
 it('exige prévia e envia o tema renomeado somente ao confirmar',async()=>{
  setup();fireEvent.click(await screen.findByRole('button',{name:'EDITAR PROGRAMAÇÃO'}));
  fireEvent.change(screen.getByLabelText('Nome do tema 1'),{target:{value:'Esperança em Deus'}});
  expect(screen.getByRole('button',{name:'Confirmar e salvar'})).toBeDisabled();
  fireEvent.click(screen.getByRole('button',{name:'Visualizar prévia'}));
  expect(screen.getByRole('button',{name:'Confirmar e salvar'})).toBeEnabled();
  fireEvent.click(screen.getByRole('button',{name:'Confirmar e salvar'}));
  await waitFor(()=>expect(state.save).toHaveBeenCalledTimes(1));
  const data=state.save.mock.calls[0]?.[0]?.data;expect(data.expected).toBe(revision.id);expect(data.config.themes[0]).toBe('Esperança em Deus');expect(data.config.weeks[0].services[0].theme).toBe('Esperança em Deus');
  await screen.findByText('Programação salva com sucesso!');
 });
 it('cancelar não grava nenhuma alteração',async()=>{setup();fireEvent.click(await screen.findByRole('button',{name:'EDITAR PROGRAMAÇÃO'}));fireEvent.change(screen.getByLabelText('Nome do tema 1'),{target:{value:'Outro tema'}});fireEvent.click(screen.getByRole('button',{name:'Cancelar'}));expect(state.save).not.toHaveBeenCalled();});
 it('mantém o rascunho se a gravação falhar',async()=>{state.save.mockRejectedValue(new Error('A programação mudou.'));setup();fireEvent.click(await screen.findByRole('button',{name:'EDITAR PROGRAMAÇÃO'}));fireEvent.change(screen.getByLabelText('Nome do tema 1'),{target:{value:'Outro tema'}});fireEvent.click(screen.getByRole('button',{name:'Visualizar prévia'}));fireEvent.click(screen.getByRole('button',{name:'Confirmar e salvar'}));await screen.findByText('A programação mudou.');expect(screen.getByLabelText('Nome do tema 1')).toHaveValue('Outro tema');});
});