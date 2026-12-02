import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import { cleanup,fireEvent,render,screen,waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from '../store/store';
import { get,post } from '../services/api';
import KeyGeneration from '../pages/KeyGeneration/KeyGeneration';
import SecurityTesting from '../pages/SecurityTesting/SecurityTesting';

vi.mock('../services/api',()=>({get:vi.fn(),post:vi.fn(),errorMessage:(error:unknown)=>error instanceof Error?error.message:'Failed'}));
afterEach(()=>cleanup());
beforeEach(()=>{vi.mocked(get).mockReset();vi.mocked(post).mockReset()});
const keys={curve:'P-256',publicKey:'PUBLIC PEM',privateKey:'PRIVATE PEM',bits:256,durationMs:1.5,coordinates:{x:'abc',y:'def'}};

describe('Cryptographic page state',()=>{
  it('renders a real API key response',async()=>{
    vi.mocked(post).mockResolvedValue(keys);
    render(<Provider store={store}><KeyGeneration/></Provider>);
    fireEvent.click(screen.getByRole('button',{name:'Generate keys'}));
    await waitFor(()=>expect(screen.getByText('PUBLIC PEM')).toBeInTheDocument());
    expect(post).toHaveBeenCalledWith('/keys/generate',{curve:'P-256'});
    expect(screen.getByText('1.50 ms')).toBeInTheDocument();
  });
  it('shows loading and an API error',async()=>{
    let reject!: (error:Error)=>void;
    vi.mocked(post).mockImplementation(()=>new Promise((_resolve,fail)=>{reject=fail}));
    render(<Provider store={store}><KeyGeneration/></Provider>);
    fireEvent.click(screen.getByRole('button',{name:'Generate keys'}));
    await waitFor(()=>expect(screen.getByRole('button',{name:'Generating…'})).toBeDisabled());
    reject(new Error('Backend unavailable'));
    await waitFor(()=>expect(screen.getByRole('alert')).toHaveTextContent('Backend unavailable'));
  });
  it('shows observed security results from the API',async()=>{
    vi.mocked(get).mockResolvedValue([{id:'correct-key',name:'Correct private key',expected:'Success',concept:'Confidentiality'}]);
    vi.mocked(post).mockResolvedValue([{id:'correct-key',name:'Correct private key',expected:'Success',actual:'Decryption succeeded',concept:'Confidentiality',pass:true,durationMs:1.2}]);
    render(<Provider store={store}><SecurityTesting/></Provider>);
    await waitFor(()=>expect(screen.getByText('Correct private key')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button',{name:'Run all 9 tests'}));
    await waitFor(()=>expect(screen.getByText('1 / 1 passed')).toBeInTheDocument());
    expect(screen.getByText(/PASS · Decryption succeeded/)).toBeInTheDocument();
  });
});
