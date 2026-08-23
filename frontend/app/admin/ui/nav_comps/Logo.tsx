import Logo from '../../../../components/logo';

export default function SideLogo()
{
    return (
        <div className='min-h-44 min-w-full flex items-center justify-center cursor-pointer select-none'>
            <Logo className='ml-10' width={80} height={80}/>
            <p className='flex-1 text-primary font-bold text-3xl '>Pharmap</p>
        </div>
    );
}